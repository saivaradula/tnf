import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import {
  BackLinkText,
  ConfirmationType,
  DiscountType,
  InvoiceDetailTypeList,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  RoutingPath,
} from '@app/core/enums';
import {
  AppliedTaxModel,
  BusinessTax,
  Client,
  DynamicColumnModel,
  ExpenseTaskUserModel,
  InvoiceDetail,
  JobSubTaskModel,
  JobTaskModel,
  PaymentDueTerms,
} from '@app/core/models';
import { CommonService, SettingService } from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import { ChangeConfirmationComponent } from '@app/core/shared/components/common/change-confirmation/change-confirmation.component';
import {
  CalculateInvoiceByClientId,
  GetAllClientsWithContact,
  GetBusinessInvoice,
  GetBusinessTax,
  GetExpenseByClientId,
  GetExpensesById,
  GetPaymentDueList,
  PaymentDueState,
  SetClientId,
  SetInvoiceDueAmount,
  SettingsState,
} from '@app/core/store';
import { GetJobByClientId, GetJobSubTaskByJobId } from '@app/core/store/job';
import { CapiumpayDialogComponent } from '@app/modules/home/common/capiumpay-dialog/capiumpay-dialog.component';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable, Subject, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-invoice-basic-info',
  templateUrl: './invoice-basic-info.component.html',
  styleUrls: ['./invoice-basic-info.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class InvoiceBasicInfoComponent implements OnInit {
  clientForm: FormGroup;
  invoiceForm: FormGroup;
  footerForm: FormGroup;
  clientList: Client[];
  paymentDueTermsList: PaymentDueTerms[];
  clientDetails: any;
  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  clientId = this.defaultGuidValue;
  stripeList: any[] = [];
  basicInfoSubscription: Subscription;
  invoiceDetailForm: UntypedFormGroup;
  invoiceDetailArray: any;
  tableDataSource: MatTableDataSource<AbstractControl>;
  typesList = InvoiceDetailTypeList;
  showStripeAccounts = false;
  selectedTypeId: string;
  selectedTypeIndex: number;

  showClientForm = false;
  showCompanyForm = false;
  showInvoiceSettingsForm = false;
  isShowColumn = true;
  isAllSelected: boolean;
  dynamicColumnList: DynamicColumnModel[] = [];
  jobTaskList: JobTaskModel[] = [];
  jobTaskData: JobTaskModel[] = [];
  jobSubTaskList: any[] = [];
  jobSubTaskData: any[] = [];

  //#region  Discount/Cost Section
  businessTax: BusinessTax[];
  discountForm: FormGroup;
  costForm: FormGroup;
  showDiscountSection = false;
  showCostSection = false;
  isDiscount = false;
  isDiscountAdded = false;
  isCostRateAdded = false;
  isDiscountCost = true;
  discountText: string;
  subTotal = 0.0;
  totalVatTax = 0.0;
  totalAmount = 0.0;
  selectedTax: any;
  discountedValue = 0.0;
  costValue = 0.0;
  discountType = DiscountType;
  selectedDiscountType = DiscountType.Euro;
  selectedCostType = DiscountType.Euro;
  appliedTaxListAmt: AppliedTaxModel[];
  selectedTaxId: Guid;
  isVatRegistered = false;
  //#endregion
  moduleId = Modules.Invoice;
  columnDetails: any = [
    { id: 0, value: 'type' },
    { id: 1, value: 'job/task' },
    { id: 2, value: 'description' },
    { id: 3, value: 'hrs/qty' },
    { id: 4, value: 'price' },
    { id: 5, value: 'amount' },
    { id: 6, value: 'closeButton' },
  ];

  dueDate = new Date();
  minStartDate: Date;
  expenseTaskList: ExpenseTaskUserModel[] = [];
  expenseTaskData: ExpenseTaskUserModel[] = [];

  displayInvoiceDetailColumns: string[] = [];

  @Input() invoiceId: Guid;

  @Input() triggerEditInvoiceBasicInfoData: Observable<any>;

  @Output()
  readonly editClientClick = new EventEmitter<any>();

  @Output()
  readonly editInvoiceSettingClick = new EventEmitter<any>();

  triggerDynamicColumnData: Subject<any> = new Subject<any>();

  isFormValid: boolean = false;
  @Input() triggerIsFormInvalid: Observable<any>;
  isDiscountExceeds: boolean = false;
  isAllIncludeExclude: boolean = true;
  capiumPayList: any;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private store: Store,
    private settingService: SettingService,
    private commonService: CommonService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getClientsList();
    this.getPaymentDueTerms();
    setTimeout(() => {
      this.getBusinessInvoice();
    }, 500);
    this.getStripeAccounts();
    this.getBusinessTax();
    this.basicInfoSubscription =
      this.triggerEditInvoiceBasicInfoData?.subscribe((data) => {
        if (data) {
          this.getBusinessInvoice();
          this.editInvoice(data);
          setTimeout(() => {
            this.editDynamicColumnSettings(data.settings);
            this.editInvoiceDetails(data);
          }, 500);
        }
      });
    this.triggerIsFormInvalid?.subscribe((data) => {
      this.isFormValid = data;
    });
  }

  ngOnDestroy(): void {
    this.basicInfoSubscription?.unsubscribe();
  }

  setForm(): void {
    this.clientForm = this.formBuilder.group({
      fullName: new FormControl<string | null>(''),
    });

    this.invoiceForm = this.formBuilder.group({
      titleStartDate: new FormControl<Date | null>(new Date()),
      invoiceId: new FormControl<string | null>('', Validators.required),
      estimateId: new FormControl<string | null>(''),
      paymentDue: new FormControl<number | null>(1),
      dueDate: new FormControl<Date | null>(new Date()),
      isTrackable: new FormControl<boolean | null>(false),
    });

    this.footerForm = this.formBuilder.group({
      footer: new FormControl<string | null>(''),
      capipayPayment: new FormControl<boolean>(false),
    });

    this.discountForm = this.formBuilder.group({
      discountName: new FormControl<string | null>(''),
      discountType: new FormControl<string | null>('0'),
      discountValue: new FormControl<string | null>(''),
    });

    this.costForm = this.formBuilder.group({
      costName: new FormControl<string | null>(''),
      costType: new FormControl<string | null>('0'),
      costValue: new FormControl<string | null>(''),
    });

    this.setInvoiceDetailForm(true);
  }

  editInvoice(res): void {
    this.dueDate = new Date(res.dueDate ?? new Date());
    this.minStartDate = new Date(res.invoiceDate);

    this.invoiceForm.patchValue({
      titleStartDate: res.invoiceDate,
      invoiceId: res.invoiceNo,
      estimateId: res.externalEstimateId,
      paymentDue: res.paymentDueTermsId,
      dueDate: res.dueDate,
    });
    this.footerForm.patchValue({
      footer: res.footer,
      capipayPayment: res.isCapiumPayPayment,
    });

    if (res.costAmount) {
      this.costValue = res.costAmount;
      this.costForm.controls.costName.setValue(res.costName);
      this.costForm.controls.costValue.setValue(res.costAmount);
      if (res.isCostInPercentage) {
        this.selectedCostType = DiscountType.Percentage;
        this.costForm.controls.costType.setValue('1');
      } else {
        this.selectedCostType = DiscountType.Euro;
        this.costForm.controls.costType.setValue('0');
      }
      this.isCostRateAdded = true;
    } else {
      this.costValue = 0.0;
      this.isCostRateAdded = false;
    }

    if (res.discountAmount) {
      this.discountedValue = res.discountAmount;
      this.discountForm.controls.discountName.setValue(res.discountName);
      this.discountForm.controls.discountValue.setValue(res.discountAmount);
      if (res.isDiscountInPercentage) {
        this.selectedDiscountType = DiscountType.Percentage;
        this.discountForm.controls.discountType.setValue('1');
      } else {
        this.selectedDiscountType = DiscountType.Euro;
        this.discountForm.controls.discountType.setValue('0');
      }
      this.isDiscountAdded = true;
    } else {
      this.discountedValue = 0.0;
      this.isDiscountAdded = false;
    }

    this.setTaxOnEdit(res);
    this.getClientsList(res.clientId);
  }

  setTaxOnEdit(res) {
    if (res.taxId) {
      const invoiceSettings = this.store.selectSnapshot(
        SettingsState.getBusinessInvoice
      );
      this.isVatRegistered = invoiceSettings.isVatRegistered ?? false;
      this.selectedTaxId = res.taxId;
      this.totalVatTax = this.isVatRegistered
        ? this.businessTax
            .filter((x) => x.universalId === this.selectedTaxId)
            .map((x) => x.rate)[0]
        : 0;
      this.selectedTax = this.isVatRegistered
        ? this.businessTax.filter(
            (x) => x.universalId === this.selectedTaxId
          )[0]
        : null;
    } else {
      this.resetTax();
    }
  }

  resetTax(): void {
    this.isVatRegistered = false;
    this.selectedTaxId = this.defaultGuidValue;
    this.totalVatTax = 0;
    this.selectedTax = null;
  }

  editInvoiceDetails(data: any): void {
    if (data.invoiceDetails && data.invoiceDetails.length > 0) {
      this.resetForm();

      data.invoiceDetails.forEach((item, i) => {
        this.invoiceDetailArray.push(this.buildOrderItemsForm(item));
      });

      this.setDataSource(this.invoiceDetailArray);
      this.calculateTotalAmount();
    } else {
      this.resetForm();
      this.createRow();
    }
  }

  buildOrderItemsForm(item: InvoiceDetail): FormGroup {
    return this.formBuilder.group({
      typeId: [{ value: item.typeId, disabled: item.isTrackable ?? false }],
      itemId: [{ value: item.itemId, disabled: item.isTrackable ?? false }],
      itemName: [{ value: item.itemName, disabled: item.isTrackable ?? false }],
      subItemId: [
        { value: item.subItemId, disabled: item.isTrackable ?? false },
      ],
      subItemName: [
        { value: item.subItemName, disabled: item.isTrackable ?? false },
      ],
      totalQuantity: [
        {
          value: item.totalQuantity ? item.totalQuantity : 0,
          disabled: item.isTrackable ?? false,
        },
      ],
      price: [
        {
          value: item.price ? item.price : 0,
          disabled: item.isTrackable ?? false,
        },
      ],
      amount: [{ value: item.amount, disabled: true }],
      universalId: item.universalId,
      isTrackable: item.isTrackable,
    });
  }

  setDataSource(array: UntypedFormArray): void {
    this.tableDataSource = new MatTableDataSource(array.controls);
  }

  setInvoiceDetailForm(addNewRow: boolean): void {
    this.invoiceDetailForm = new FormGroup({
      invoiceDetailArray: new UntypedFormArray([]),
    });

    this.invoiceDetailArray = this.invoiceDetailForm.get(
      'invoiceDetailArray'
    ) as UntypedFormArray;

    this.setDataSource(this.invoiceDetailArray);
    if (addNewRow) this.createRow();
  }

  createRow(): void {
    this.invoiceDetailArray = this.invoiceDetailForm.get(
      'invoiceDetailArray'
    ) as UntypedFormArray;

    this.invoiceDetailArray.push(this.createItem());

    this.setDataSource(this.invoiceDetailArray);
  }

  createItem(): FormGroup {
    return this.formBuilder.group({
      isTrackable: new FormControl<boolean | null>(false),
      universalId: new FormControl<Guid | null>(this.defaultGuidValue),
      invoiceId: new FormControl<Guid | null>(this.defaultGuidValue),
      typeId: new FormControl<number | null>(1),
      itemId: new FormControl<Guid | null>(this.defaultGuidValue),
      subItemId: new FormControl<Guid | null>(this.defaultGuidValue),
      itemName: new FormControl<string | null>(''),
      subItemName: new FormControl<string | null>('', Validators.required),
      totalQuantity: new FormControl<number | null>(null),
      price: new FormControl<number | null>(null, Validators.required),
      amount: new FormControl<string | null>({ value: '', disabled: true }),
    });
  }

  resetForm(): void {
    const frmArray = this.invoiceDetailForm.get(
      'invoiceDetailArray'
    ) as UntypedFormArray;
    frmArray.clear();
  }

  getClientsList(universalId?: Guid): void {
    this.store
      .dispatch(new GetAllClientsWithContact())
      .pipe(
        tap((res) => {
          this.clientList = res.client.clientList;
          this.clientId = universalId ?? this.clientList[0].universalId!;
          this.setClientDetails(universalId, false);
          if (this.clientId !== this.defaultGuidValue) {
            this.getJobTasksList();
          }
        })
      )
      .subscribe();
  }

  setClientDetails(universalId?: Guid, isFromClientSelected?: boolean): void {
    if (universalId) {
      this.clientList.forEach((item) => {
        if (item.universalId === universalId) {
          this.clientId = universalId;
          this.clientForm.controls.fullName.setValue(universalId);
          this.clientDetails = item;
          if (isFromClientSelected)
            this.invoiceForm.controls.paymentDue.setValue(
              item.paymentDueTermsId
            );
        }
      });
    } else if (this.clientId !== this.defaultGuidValue) {
      this.clientList.forEach((item) => {
        if (item.universalId === this.clientId) {
          this.clientForm.controls.fullName.setValue(this.clientId);
          this.clientDetails = item;
          this.invoiceForm.controls.paymentDue.setValue(item.paymentDueTermsId);
        }
      });
    } else {
      this.clientId = this.clientList[0].universalId!;
      this.clientForm.controls.fullName.setValue(
        this.clientList[0].universalId
      );
      this.clientDetails = this.clientList[0];
    }
  }

  getPaymentDueTerms(): void {
    this.store
      .dispatch(new GetPaymentDueList())
      .pipe(
        tap(() => {
          this.paymentDueTermsList = this.store.selectSnapshot(
            PaymentDueState.getPaymentDue
          );
          this.invoiceForm.controls.paymentDue.setValue(
            this.paymentDueTermsList[0].universalId
          );
        })
      )
      .subscribe();
  }

  getStripeAccounts(): void {
    this.settingService.getUserMailList(3).subscribe((res: any) => {
      this.stripeList = res;
    });
  }

  removeStripeAccount() {
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          id: 3,
          type: ConfirmationType.Mail,
          moduleName: ModuleName.StripeDelete,
          headerText: NotificationHeader.deleteYourAccount,
          detailText: NotificationDetails.deleteYourAccountText,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.commonService.onSuccess(
            NotificationTextMessage.stripeAccountDeleteSucessfully
          );
          this.getStripeAccounts();
        }
      });
  }

  reauthenticate(): void {
    this.dialog.open(ConfirmationBoxComponent, {
      data: {
        universalId: this.stripeList[0].universalId,
        id: [3],
        type: ConfirmationType.Mail,
        moduleName: ModuleName.StripeReauth,
        headerText: NotificationHeader.reauthenticateYourAccount,
        detailText:
          NotificationDetails.reauthenticateYourAccountFromInvoiceText,
      },
    });
  }

  onClientSelectionChange(val: any): void {
    const details = this.invoiceDetailArray.getRawValue();
    if (details.length > 0 && this.checkDetailsValidation()) {
      this.dialog
        .open(ChangeConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            headerText: NotificationHeader.importHeaderText,
            bodyText: NotificationDetails.changeClientMessage,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.clientId = val;
            this.clientChanged(val);
            this.onTrackedTimeChange(
              this.invoiceForm.controls.isTrackable.value
            );
          } else {
            this.setClientDetails(this.clientId, true);
          }
        });
    } else {
      this.clientId = val;
      this.getJobTasksList();
      this.setInvoiceDetailForm(true);
      this.setClientDetails(val, true);
      this.onTrackedTimeChange(this.invoiceForm.controls.isTrackable.value);
    }
  }

  clientChanged(val): void {
    this.clientList.forEach((item) => {
      if (item.universalId === val) {
        this.clientDetails = item;
        this.invoiceForm.controls.paymentDue.setValue(item.paymentDueTermsId);
      }
    });
    this.getJobTasksList();
    this.setInvoiceDetailForm(true);
    this.subTotal = 0.0;
    this.totalAmount = 0.0;
    this.totalVatTax = this.isVatRegistered
      ? this.businessTax
          .filter((x) => x.universalId === this.selectedTaxId)
          .map((x) => x.rate)[0]
      : 0;
  }

  addNewRow(): void {
    this.createRow();
  }

  editDynamicColumnSettings(data: any): void {
    const array: string[] = [];

    this.dynamicColumnList = data;
    this.dynamicColumnList.forEach((element) => {
      if (element.isSelected) {
        let item = element.settingName.toLowerCase();
        switch (item) {
          case 'job id - task':
            item = 'job/task';
            break;

          case 'hours/qty':
            item = 'hrs/qty';
            break;

          case 'price(gbp)':
            item = 'price';
            break;

          case 'amount(gbp)':
            item = 'amount';
            break;

          default:
            break;
        }
        array.push(item);
      }
    });
    array.push('closeButton');

    this.displayInvoiceDetailColumns = array;

    this.isAllSelected = this.dynamicColumnList.every(function (item: any) {
      return item.isSelected === true;
    });

    this.isShowColumn = false;

    this.triggerDynamicColumnData.next(this.dynamicColumnList);
  }

  getAllItemList(element: any): void {
    this.isShowColumn = true;
    if (element.columnData != null) {
      let item = element.columnData.settingName;
      item = this.setSettingName(item.toLowerCase());

      let value = item;
      if (element.columnData.isSelected) {
        this.singleColumnSelection(value);
      } else {
        let index = this.displayInvoiceDetailColumns.findIndex(
          (a) => a === value
        );
        this.displayInvoiceDetailColumns.splice(index, 1);
      }
    }

    if (element.isAllColumnSelected != null) {
      if (element.isAllColumnSelected) {
        let array: string[] = [];
        element.dynamicColumnList.forEach((element) => {
          if (element.isSelected) {
            let item = this.setSettingName(element.settingName.toLowerCase());
            array.push(item);
          }
        });
        array.push('closeButton');
        this.displayInvoiceDetailColumns = array;
      } else {
        this.displayInvoiceDetailColumns = ['closeButton'];
      }
    }

    this.dynamicColumnList = element.dynamicColumnList;
    this.isAllSelected = this.dynamicColumnList.every(function (item: any) {
      return item.isSelected === true;
    });
  }

  setSettingName(item: any) {
    switch (item) {
      case 'job id - task':
        item = 'job/task';
        break;
      case 'hours/qty':
        item = 'hrs/qty';
        break;
      case 'price(gbp)':
        item = 'price';
        break;
      case 'amount(gbp)':
        item = 'amount';
        break;

      default:
        break;
    }
    this.clientForm.markAsDirty();
    return item;
  }

  singleColumnSelection(value: any): void {
    this.columnDetails.forEach((element) => {
      if (value === element.value) {
        this.displayInvoiceDetailColumns.splice(element.id, 0, value);
        this.displayInvoiceDetailColumns.sort((a, b) => {
          let index1 = this.columnDetails
            .map((object) => object.value)
            .indexOf(a);
          let index2 = this.columnDetails
            .map((object) => object.value)
            .indexOf(b);
          return index1 - index2;
        });
      }
    });
  }

  invoiceDeletedDetail(index: number, element: any): void {
    this.invoiceDetailArray = this.invoiceDetailForm.get(
      'invoiceDetailArray'
    ) as UntypedFormArray;

    if (this.invoiceDetailArray.length > 1)
      this.invoiceDetailArray.removeAt(index);

    this.setDataSource(this.invoiceDetailArray);
    if (this.invoiceDetailArray.controls.length === 0) {
      this.clearDiscountCost();
      this.isDiscountCost = true;
    }
    this.onDiscountAdd();
    if (this.isDiscountExceeds) {
      this.commonService.onFailure(NotificationTextMessage.discountExceeds);
      this.clearDiscountValidation();
      this.isDiscountExceeds = false;
      this.discountForm.controls.discountName.setValue('');
      this.discountForm.controls.discountValue.setValue('');
    }
    this.calculateTotalAmount();
    this.invoiceDetailArray.markAsDirty();
  }

  //#region Discount/Cost Section
  getBusinessTax(): void {
    this.store
      .dispatch(new GetBusinessTax())
      .pipe(
        tap(() => {
          this.businessTax = this.store.selectSnapshot(
            SettingsState.getBusinessTax
          );
        })
      )
      .subscribe();
  }

  showDiscount(): void {
    this.showDiscountSection = true;
    this.showCostSection = false;
    this.discountForm.get('discountName')?.addValidators(Validators.required);
    this.discountForm.get('discountValue')?.addValidators(Validators.required);
    if (
      this.costForm.get('costName')?.value === '' ||
      this.costForm.get('costValue')?.value === ''
    ) {
      this.clearCostValidation();
    }
  }

  showCost(): void {
    this.showCostSection = true;
    this.showDiscountSection = false;
    this.costForm.get('costName')?.addValidators(Validators.required);
    this.costForm.get('costValue')?.addValidators(Validators.required);
    if (
      this.discountForm.get('discountName')?.value === '' ||
      this.discountForm.get('discountValue')?.value === ''
    ) {
      this.clearDiscountValidation();
    }
  }

  onDiscountAdd(): void {
    let calDiscount = 0;
    let subTotal = 0;
    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      const amount = +this.invoiceDetailArray.at(i).get('amount')?.value;
      if (amount) {
        subTotal += amount;
      }
    }
    switch (this.selectedDiscountType) {
      case DiscountType.Percentage:
        calDiscount = (subTotal * this.discountedValue) / 100;
        this.isDiscountExceeds =
          this.discountedValue > calDiscount ? true : false;
        break;

      case DiscountType.Euro:
        this.isDiscountExceeds = this.discountedValue > subTotal ? true : false;
        break;

      default:
        break;
    }

    if (!this.isDiscountExceeds) {
      this.isDiscountAdded = true;
      this.showDiscountSection = false;
    } else {
      this.isDiscountAdded = false;
      this.discountedValue = 0;
      this.discountForm.controls.discountValue.setValue('');
    }

    this.calculateTotalAmount();
  }

  onDiscountDelete(): void {
    this.showDiscountSection = false;
    this.isDiscountAdded = false;
    this.discountedValue = 0;
    this.discountForm.reset();
    this.clearDiscountValidation();
    this.calculateTotalAmount();
  }

  clearDiscountValidation(): void {
    this.discountForm.get('discountName')?.clearValidators();
    this.discountForm.get('discountValue')?.clearValidators();
    this.discountForm.controls['discountName'].updateValueAndValidity();
    this.discountForm.controls['discountValue'].updateValueAndValidity();
  }

  onCostAdd(): void {
    this.isCostRateAdded = true;
    this.calculateTotalAmount();
    this.showCostSection = false;
  }

  onAddDiscountValue(): void {
    this.discountedValue = Number(
      this.discountForm.controls.discountValue.value
    );
  }

  onAddCostValue(): void {
    this.costValue = Number(this.costForm.controls.costValue.value);
  }

  onCostDelete(): void {
    this.showCostSection = false;
    this.isCostRateAdded = false;
    this.costValue = 0;
    this.costForm.reset();
    this.clearCostValidation();
    this.calculateTotalAmount();
  }

  clearCostValidation(): void {
    this.costForm.get('costName')?.clearValidators();
    this.costForm.get('costValue')?.clearValidators();
    this.costForm.controls['costName'].updateValueAndValidity();
    this.costForm.controls['costValue'].updateValueAndValidity();
  }

  onDiscountTypeSelection(event: any): void {
    this.discountForm.controls.discountValue.setValue('');
    this.discountedValue = 0;
    if (event.value === '0') {
      this.selectedDiscountType = DiscountType.Euro;
    }
    if (event.value === '1') {
      this.selectedDiscountType = DiscountType.Percentage;
    }
    this.calculateTotalAmount();
  }

  onCostTypeSelection(event: any): void {
    this.costForm.controls.costValue.setValue('');
    this.costValue = 0;
    if (event.value === '0') {
      this.selectedCostType = DiscountType.Euro;
    }
    if (event.value === '1') {
      this.selectedCostType = DiscountType.Percentage;
    }
    this.calculateTotalAmount();
  }

  clearDiscountCost(): void {
    this.showDiscountSection = false;
    this.isDiscountAdded = false;
    this.discountedValue = 0;
    this.discountForm.reset();
    this.discountForm.controls.discountType.setValue('0');
    this.showCostSection = false;
    this.isCostRateAdded = false;
    this.costValue = 0;
    this.costForm.reset();
    this.costForm.controls.costType.setValue('0');
  }

  calculateTotalAmount(): void {
    this.subTotal = 0;
    this.totalAmount = 0;
    this.totalVatTax = 0;
    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      const amount = +this.invoiceDetailArray.at(i).get('amount')?.value;
      if (amount) {
        this.subTotal += amount;

        this.taxCalculations();
        let calDiscount = 0;
        this.calculateDiscountCost(calDiscount, this.totalVatTax);
      }
      this.store
        .dispatch(new SetInvoiceDueAmount(this.totalAmount))
        .subscribe();
    }
    if (this.subTotal > 0) {
      this.isDiscountCost = false;
    }
  }

  taxCalculations(): void {
    const totalVatAmount = this.isVatRegistered
      ? +this.businessTax
          .filter((x) => x.universalId === this.selectedTaxId)
          .map((x) => x.rate)
      : 0;
    this.appliedTaxListAmt = [];
    this.businessTax.forEach((element) => {
      if (this.selectedTaxId === element.universalId) {
        this.appliedTaxListAmt.push({
          taxId: element.universalId,
          rate: (this.subTotal * element.rate) / 100,
        });
      }
    });
    let taxPer = 0;
    if (this.isDiscountAdded && !this.isCostRateAdded) {
      taxPer = ((this.subTotal - this.discountedValue) * totalVatAmount) / 100;
    } else {
      taxPer =
        ((this.subTotal + this.costValue - this.discountedValue) *
          totalVatAmount) /
        100;
    }
    this.totalVatTax = taxPer;
  }

  calculateDiscountCost(calDiscount: any, totalVatAmount: any): void {
    switch (this.selectedDiscountType) {
      case DiscountType.Percentage:
        calDiscount = (this.subTotal * this.discountedValue) / 100;
        this.totalAmount =
          this.subTotal - calDiscount + this.costValue + totalVatAmount;
        break;
      case DiscountType.Euro:
        this.totalAmount =
          this.subTotal -
          this.discountedValue +
          this.costValue +
          totalVatAmount;
        break;

      default:
        break;
    }
    switch (this.selectedCostType) {
      case DiscountType.Percentage:
        calDiscount =
          calDiscount > 0
            ? (this.subTotal * this.discountedValue) / 100
            : this.discountedValue;

        const calCost = (this.subTotal * this.costValue) / 100;
        this.totalAmount =
          this.subTotal - calDiscount + calCost + totalVatAmount;
        break;

      case DiscountType.Euro:
        calDiscount =
          calDiscount > 0
            ? (this.subTotal * this.discountedValue) / 100
            : this.discountedValue;

        this.totalAmount =
          this.subTotal - calDiscount + this.costValue + totalVatAmount;
        break;

      default:
        break;
    }
  }
  //#endregion

  setTaxDetails(invoiceSettings): void {
    if (this.invoiceId === this.defaultGuidValue) {
      this.isVatRegistered = invoiceSettings.isVatRegistered ?? false;
      this.selectedTaxId = invoiceSettings.isVatRegistered
        ? invoiceSettings.defaultTaxId!
        : this.defaultGuidValue;
      this.selectedTax = this.isVatRegistered
        ? this.businessTax.filter(
            (x) => x.universalId === this.selectedTaxId
          )[0]
        : null;
    }
  }

  getBusinessInvoice(): void {
    this.store
      .dispatch(new GetBusinessInvoice())
      .pipe(
        tap(() => {
          const invoiceSettings = this.store.selectSnapshot(
            SettingsState.getBusinessInvoice
          );

          if (invoiceSettings) {
            this.editDynamicColumnSettings(invoiceSettings.settings);
            if (this.invoiceId === this.defaultGuidValue) {
              this.invoiceForm.controls.invoiceId.setValue(
                invoiceSettings.newInvoiceNumber?.toString()
              );
              this.footerForm.controls.footer.setValue(
                invoiceSettings.invoiceFooter
              );
            }

            const isInvoiceAutoGenerated =
              invoiceSettings.isInvoiceIdAutoGenerated ?? false;

            if (isInvoiceAutoGenerated) {
              this.invoiceForm.controls.invoiceId.disable();
            } else {
              this.invoiceForm.controls.invoiceId.enable();
            }
            this.setTaxDetails(invoiceSettings);
          }
        })
      )
      .subscribe();
  }

  editClient(): void {
    const tiggerValue = {
      componentName: ModuleName.Clients,
      linkText: BackLinkText.Invoice,
      clientId: this.clientForm.controls.fullName.value,
    };
    this.editClientClick.emit(tiggerValue);
    this.store
      .dispatch(new SetClientId(this.clientForm.controls.fullName.value ?? 0))
      .subscribe();
  }

  validationDates(): void {
    this.invoiceForm.controls.dueDate.setValue(
      this.invoiceForm.controls.titleStartDate.value
    );
  }

  onPaymentDueChange(event): void {
    const data = this.paymentDueTermsList.find((x) => x.universalId === event)!;
    if (data.dueType === 1 && data.name === 'Custom date') {
      this.dueDate = this.invoiceForm.controls.dueDate.value;
    } else if (data.dueType === 0 && data.dueInDays === null) {
      this.dueDate = new Date();
    } else if (data.dueType === 0 && data.dueInDays && data.dueInDays > 0) {
      const date = new Date();
      date.setDate(date.getDate() + data.dueInDays);
      this.dueDate = date;
    } else if (
      data.dueType === 1 &&
      data.dueByDaysOfMonth &&
      data.dueByDaysOfMonth > 0
    ) {
      let date = new Date();
      date = new Date(
        date.getFullYear(),
        date.getMonth(),
        data.dueByDaysOfMonth
      );
      this.dueDate = date;
    } else {
      this.dueDate = new Date();
    }

    if (this.invoiceForm.controls.paymentDue.value === 2) {
      this.invoiceForm.get('dueDate')?.addValidators(Validators.required);
    } else {
      this.invoiceForm.get('dueDate')?.clearValidators();
    }
  }

  getJobTasksList(): void {
    this.store
      .dispatch(new GetJobByClientId(this.clientId))
      .pipe(
        tap((res) => {
          this.jobTaskList = res.job.jobTaskList;
          this.jobTaskData = this.jobTaskList;
        })
      )
      .subscribe();
  }

  editInvoiceSettings(): void {
    this.editInvoiceSettingClick.emit();
  }

  showstripeAccount(): void {
    this.integrateStripe();
    this.showStripeAccounts = !this.showStripeAccounts;
  }

  integrateStripe(): void {
    let checkRecurringUrl = RoutingPath.addInvoice;
    this.dialog.open(ConfirmationBoxComponent, {
      data: {
        id: [3],
        type: ConfirmationType.Mail,
        moduleName: ModuleName.StripeIntegration,
        headerText: NotificationHeader.navigateMeToStripe,
        detailText: NotificationDetails.navigateMeToStripeText,
        redirectUrl: '/' + checkRecurringUrl,
      },
    });
  }

  onTypeSelectionChange(event, index): void {
    this.selectedTypeId = event;
    this.selectedTypeIndex = index;
    for (const [
      currentIndex,
      control,
    ] of this.invoiceDetailArray.controls.entries()) {
      if (currentIndex === index) {
        control.get('itemName')?.setValue('');
        control.get('subItemName')?.setValue('');
        control.get('totalQuantity')?.setValue(null);
        control.get('price')?.setValue(0);
        control.get('amount')?.setValue('');
      }
    }
    switch (+this.selectedTypeId) {
      case InvoiceDetailTypeList.Service:
        this.getJobTasksList();
        break;

      case InvoiceDetailTypeList.Expense:
        this.getExpenseTasksList(index);
        break;

      case InvoiceDetailTypeList.Adhoc:
        break;

      default:
        break;
    }
  }

  onJobSearch(event): void {
    this.jobTaskList = this.jobTaskData;
    const jobTaskSearhText = event.currentTarget.value;
    const selectedArray: JobTaskModel[] = [];
    this.jobTaskList.forEach((item) => {
      if (item.name.includes(jobTaskSearhText)) {
        selectedArray.push(item);
      }
    });
    if (jobTaskSearhText) {
      this.jobTaskList = selectedArray;
    }
  }

  onJobSelectionChange(event, index): void {
    this.jobTaskList = this.jobTaskData;
    const selectedOption = this.jobTaskList.find(
      (x) => x.name === event.option.value
    )?.jobId;
    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      this.invoiceDetailArray.at(index).get('subItemName')?.setValue('');
      this.invoiceDetailArray.at(index).get('totalQuantity')?.setValue(null);
      this.invoiceDetailArray.at(index).get('price')?.setValue(0);
      this.invoiceDetailArray.at(index).get('amount')?.setValue('');
      if (i === index) {
        this.invoiceDetailArray.at(i).get('itemId')?.setValue(selectedOption);
      }
    }

    this.getJobSubtaskTaskDetailList(selectedOption, index);
  }

  getJobSubtaskTaskDetailList(jobId, index): void {
    this.store
      .dispatch(new GetJobSubTaskByJobId(jobId))
      .pipe(
        tap((res) => {
          this.jobSubTaskList[index] = res.job.jobSubTaskList;
          this.jobSubTaskData = this.jobSubTaskList[index];
        })
      )
      .subscribe();
  }

  onSubtaskSearch(event, index): void {
    this.jobSubTaskList[index] = this.jobSubTaskData;
    const taskSearhText = event.currentTarget.value;
    const selectedArray: JobSubTaskModel[] = [];
    if (taskSearhText) {
      this.jobSubTaskList[index] = selectedArray;
    }
  }

  onSubtaskSelection(event, index): void {
    this.jobSubTaskList[index] = this.jobSubTaskData;
    const selectedOption = this.jobSubTaskList[index].find(
      (x) => x.name === event.option.value
    )?.universalId;
    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      if (i === index) {
        this.invoiceDetailArray
          .at(i)
          .get('subItemId')
          ?.setValue(selectedOption);
        this.invoiceDetailArray.at(i).get('price')?.setValue(0);
      }
    }
    this.onPriceKeyUp(0, index);
  }

  onExpenseSearch(event, i): void {
    this.expenseTaskList = this.expenseTaskData;
    const expenseTaskSearhText = event.currentTarget.value;
    const selectedArray: ExpenseTaskUserModel[] = [];
    this.expenseTaskList.forEach((item) => {
      if (item.name.includes(expenseTaskSearhText)) {
        selectedArray.push(item);
      }
    });
    if (expenseTaskSearhText) {
      this.expenseTaskList = selectedArray;
    }
  }

  onExpenseSelectionChange(event, index): void {
    this.expenseTaskList = this.expenseTaskData;
    const selectedOption = this.expenseTaskList.find(
      (x) => x.name === event.option.value
    )?.expenseId;
    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      this.invoiceDetailArray.at(index).get('subItemName')?.setValue('');
      this.invoiceDetailArray.at(index).get('totalQuantity')?.setValue(null);
      this.invoiceDetailArray.at(index).get('price')?.setValue(0);
      this.invoiceDetailArray.at(index).get('amount')?.setValue('');
      if (i === index) {
        this.invoiceDetailArray.at(i).get('itemId')?.setValue(selectedOption);
      }
    }

    this.getExpenseNotes(selectedOption, index);
  }

  onQtyKeyUp(event: any, index: number): void {
    let qty = 0;
    const value = +event.target.value ? event.target.value : 1;
    if (value && value > 0) {
      qty = value;
    }

    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      if (i === index) {
        const price = +this.invoiceDetailArray.at(i).get('price')?.value;
        if (qty > 0 || price > 0) {
          const amount = qty * price;
          this.invoiceDetailArray.at(i).get('amount')?.setValue(amount);
        }
      }
    }

    this.calculateTotalAmount();
  }

  onPriceKeyUp(event: any, index: number): void {
    let price = 0;

    const value = event.target
      ? Number(event.target.value.replace(/,/g, ''))
      : event;

    if (value && value > 0) {
      price = value;
    }

    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      if (i === index) {
        const qty = +this.invoiceDetailArray.at(i).get('totalQuantity')?.value
          ? this.invoiceDetailArray.at(i).get('totalQuantity')?.value
          : 0;
        if (qty > 0 && price > 0) {
          const amount = qty * price;
          this.invoiceDetailArray.at(i).get('amount')?.setValue(amount);
        } else {
          this.invoiceDetailArray.at(i).get('amount')?.setValue('0');
        }
      }
    }
    this.calculateTotalAmount();
  }

  getExpenseTasksList(index): void {
    this.store
      .dispatch(new GetExpenseByClientId(this.clientId))
      .pipe(
        tap((res) => {
          this.expenseTaskList = res.expense.expenseTaskUserList;
          this.expenseTaskData = this.expenseTaskList;

          for (let i = 0; i < this.invoiceDetailArray.length; i++) {
            this.invoiceDetailArray.at(index).get('subItemName')?.setValue('');
            this.invoiceDetailArray
              .at(index)
              .get('totalQuantity')
              ?.setValue(null);
            this.invoiceDetailArray.at(index).get('price')?.setValue(0);
            this.invoiceDetailArray.at(index).get('amount')?.setValue('');
            if (i === index) {
              this.invoiceDetailArray
                .at(i)
                .get('itemId')
                ?.setValue(this.expenseTaskList[0].expenseId);
              this.invoiceDetailArray
                .at(i)
                .get('itemName')
                ?.setValue(this.expenseTaskList[0].name);
            }
          }

          this.getExpenseNotes(this.expenseTaskList[0].expenseId, index);
        })
      )
      .subscribe();
  }

  getExpenseNotes(expenseId, index): void {
    this.store
      .dispatch(new GetExpensesById(expenseId))
      .pipe(
        tap((res) => {
          for (let i = 0; i < this.invoiceDetailArray.length; i++) {
            if (i === index) {
              this.invoiceDetailArray
                .at(i)
                .get('subItemId')
                ?.setValue(expenseId);
              this.invoiceDetailArray
                .at(index)
                .get('subItemName')
                ?.setValue(res.expense.expenseData.notes);
              this.invoiceDetailArray
                .at(i)
                .get('totalQuantity')
                ?.setValue(res.expense.expenseData.numberOfUnits);
              this.invoiceDetailArray
                .at(i)
                .get('price')
                ?.setValue(res.expense.expenseData.unitPrice);
              this.invoiceDetailArray
                .at(i)
                .get('amount')
                ?.setValue(res.expense.expenseData.totalPrice);
            }
          }
          this.calculateTotalAmount();
        })
      )
      .subscribe();
  }

  checkDetailsValidation(): boolean {
    let isValid = true;

    this.invoiceDetailArray?.getRawValue().forEach((x, i) => {
      if (this.invoiceDetailArray.controls[i].invalid) {
        isValid = false;
      }
    });

    return isValid;
  }

  onTrackedTimeChange(isFromTracked): void {
    if (isFromTracked) {
      this.store
        .dispatch(new CalculateInvoiceByClientId(this.clientId))
        .pipe(
          tap((res) => {
            if (res.invoice.calculatedInvoiceData) {
              let calculatedInvoiceData = res.invoice.calculatedInvoiceData;
              if (calculatedInvoiceData.length) {
                this.setCalculatedInvoiceData(calculatedInvoiceData);
                this.setDataSource(this.invoiceDetailArray);
                this.calculateTotalAmount();
              }
            }
          })
        )
        .subscribe();
    } else {
      this.resetForm();
      this.createRow();

      this.totalVatTax = this.isVatRegistered
        ? this.businessTax
            .filter((x) => x.universalId === this.selectedTaxId)
            .map((x) => x.rate)[0]
        : 0;
      this.selectedTax = this.isVatRegistered
        ? this.businessTax.filter(
            (x) => x.universalId === this.selectedTaxId
          )[0]
        : null;
      this.calculateTotalAmount();
    }
    this.onDiscountDelete();
    this.onCostDelete();
    this.isDiscountCost = true;
  }

  setCalculatedInvoiceData(calculatedInvoiceData): void {
    this.invoiceDetailArray = this.invoiceDetailForm.get(
      'invoiceDetailArray'
    ) as UntypedFormArray;

    for (let i = 0; i < this.invoiceDetailArray.length; i++) {
      this.invoiceDetailArray.removeAt(i);
    }
    if (this.invoiceDetailArray.length === 1) {
      this.invoiceDetailArray.removeAt(0);
    }

    calculatedInvoiceData.forEach((item, i) => {
      this.invoiceDetailArray.push(this.buildOrderItemsForm(item));
    });
  }

  getAllMail(event: any, providerId: number): void {
    if (event.checked) {
      this.settingService.getUserMailList(providerId).subscribe((res: any) => {
        this.capiumPayList = res;

        if (this.capiumPayList.length === 0) {
          this.capiumpayDialog();
        }
      });
    }
  }

  capiumpayDialog() {
    const dialogRef = this.dialog.open(CapiumpayDialogComponent);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.integrateCapiumPay();
      }
    });
  }

  integrateCapiumPay(): void {
    let redirectUrl = window.location.origin.toString() + '/settings';
    let provider = 'capiumPay';
    let configType = '';
    let payload = {
      ProviderId: '1',
      configurationJson: configType,
      emailAddress: '',
      retunUrl: redirectUrl,

      ProviderType: provider,
    };

    this.settingService.integrateCapiumPay(payload).subscribe((res: any) => {
      if (res) {
        window.open(res, '_blank');
      }
    });
  }
}
