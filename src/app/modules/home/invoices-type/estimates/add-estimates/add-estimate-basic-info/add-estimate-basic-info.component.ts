import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Injector,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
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
import { ActivatedRoute, Router } from '@angular/router';
import {
  BackLinkText,
  DiscountType,
  InvoiceDetailTypeList,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  RoutingPath,
  SortOrdering,
} from '@app/core/enums';
import {
  AppliedTaxModel,
  BusinessTax,
  Client,
  DynamicColumnDetailModel,
  DynamicColumnModel,
  EstimateDetail,
  Estimates,
  ExpenseTaskUserModel,
  InvoiceDetail,
  NameExistModel,
  PaymentDueTerms,
  Projects,
  SubTaskModel,
  TaskModel,
  TaskModelByClient,
  TaxesModel,
} from '@app/core/models';
import {
  CommonService,
  EstimatesService,
  HighlightRow,
  NotificationService,
  SettingService,
} from '@app/core/services';
import { ChangeConfirmationComponent } from '@app/core/shared/components/common/change-confirmation/change-confirmation.component';
import {
  GetAllClientsWithContact,
  GetAllSubTaskByTaskId,
  GetAllTasks,
  GetBusinessEstimate,
  GetBusinessTax,
  GetExpenseByClientId,
  GetExpensesById,
  GetPaymentDueList,
  GetTaskByClientId,
  PaymentDueState,
  SaveBusinessFeesSettingByModuleId,
  SetClientId,
  SetEstimateId,
  SettingsState,
} from '@app/core/store';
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
  selector: 'app-add-estimate-basic-info',
  templateUrl: './add-estimate-basic-info.component.html',
  styleUrls: ['./add-estimate-basic-info.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class AddEstimateBasicInfoComponent implements OnInit, OnDestroy {
  showStripeAccounts = false;
  showCardlessAccounts = false;
  showAddcostSection = false;
  showshowAllTaxes = false;

  displayEstimateDetailColumns: string[] = [];
  columnDetails: any = [
    { id: 0, value: 'type' },
    { id: 1, value: 'job/task' },
    { id: 2, value: 'description' },
    { id: 3, value: 'hrs/qty' },
    { id: 4, value: 'price' },
    { id: 5, value: 'amount' },
    { id: 6, value: 'closeButton' },
  ];
  estimateDetailList: EstimateDetail[];
  isChecked = true;
  estimateForm: FormGroup;
  footerForm: FormGroup;
  estimateDetailForm: FormGroup;
  clientForm: FormGroup;
  selectedIndex = 0;
  showInnerTab = false;
  showOuterTab = true;
  isFormSubmitted = false;
  isFormDetailSubmitted = false;
  estimateBasicData: Estimates;
  estimateDetailData: EstimateDetail;
  estimateDetailArray: UntypedFormArray;
  tableDataSource: MatTableDataSource<AbstractControl>;

  triggerDynamicColumnData: Subject<any> = new Subject<any>();

  subTotal = 0.0;
  vatNumber = 0.0;
  totalAmount = 0.0;
  defaultVatList: TaxesModel[];
  isDisableEstimateId = false;
  showEstimateSettingsForm = false;
  componentName = '';

  taskList: TaskModel[];

  discountType = DiscountType;
  moduleId = Modules.Estimate;
  typeList = [
    {
      id: 1,
      value: 'Task',
    },
    {
      id: 2,
      value: 'Expense',
    },
  ];

  typesList = InvoiceDetailTypeList;

  @Input()
  getEditData: Observable<any>;

  @Output()
  readonly triggerAutoTab = new EventEmitter<any>();

  @Output()
  readonly closePopup = new EventEmitter<any>();

  page = 1;
  pageSize: number;
  sortBy = '';
  sortOrder = 'true';
  searchText = '';
  filter = 0;
  clientList: Client[];
  url: any;
  showClientForm = false;
  showCompanyForm = false;
  stripeList: any;
  companyName: string;
  projectData: Projects[];
  taskData: TaskModel[];
  isDirty = false;
  totalVatTax = 0.0;
  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  subscriptionRouting: Subscription;
  selectedDiscountType: string = DiscountType.Euro;
  selectedCostType: string = DiscountType.Euro;
  discountedValue = 0.0;
  costValue = 0.0;

  //#region  Discount Section
  showDiscountSection = false;
  showCostSection = false;
  isDiscount = false;
  isDiscountAdded = false;
  isCostRateAdded = false;
  isShowInvoiceSettingsForm = false;
  isDiscountCost = true;
  isAllSelected: boolean;
  dynamicColumnList: DynamicColumnModel[] = [];
  selectedExpenseTypeId: number;
  selectedExpenseTypeIndex: number;
  selectedProjectId: number;
  selectedTaskId: number;
  selectedProjectIndex: number;
  selectedTaskIndex: number;
  isBlankInvoice = true;
  isClientChanges = false;
  discountText: string;
  isEstimateAutoGenerated = false;
  isShowColumn = true;
  selectedTax: any;

  dueTermsDatalist: PaymentDueTerms[];
  dueDate = new Date();
  nameExist: NameExistModel;
  isEstimateIdDuplicate: boolean = false;
  appliedTaxListAmt: AppliedTaxModel[];

  @Input()
  triggerOnSaveClick: Observable<any>;

  @Input()
  triggerOnSaveAndNextBasicInfo: Observable<any>;

  @Input()
  triggerOnCancelBasicInfo: Observable<any>;

  @Output()
  readonly triggerSaveAllTabs = new EventEmitter<any>();

  @Output() triggerBasicInfoIsDirty: EventEmitter<boolean> =
    new EventEmitter<boolean>();

  @Output()
  readonly triggerReloadSideList = new EventEmitter<any>();

  @Output()
  readonly editEstimateSettingClick = new EventEmitter<any>();

  @Output()
  readonly triggerSettingsBasicInfo = new EventEmitter<any>();

  @Output()
  readonly editClientClick = new EventEmitter<any>();

  @Input()
  triggerSaveBasicInfo: Observable<any>;

  @Input()
  triggerIsAddMode: Observable<boolean>;
  highlightRow: HighlightRow;
  notify: NotificationService;
  router: Router;
  store: Store;
  _Activatedroute: ActivatedRoute;
  datepipe: DatePipe;
  basicInfoSubscription: Subscription;
  dialog: MatDialog;

  @Input()
  triggerEditEstimateBasicInfoData: Observable<any>;
  @Input()
  triggerIsFormInvalid: Observable<any>;
  selectedTypeId: string;
  selectedTypeIndex: number;
  expenseTaskList: ExpenseTaskUserModel[] = [];
  expenseTaskData: ExpenseTaskUserModel[] = [];
  clientId = this.defaultGuidValue;
  clientDetails: any;
  taskListByClient: TaskModelByClient[] = [];
  taskDataByClient: TaskModelByClient[] = [];
  subTaskList: any[] = [];
  subTaskData: any[] = [];
  businessTax: BusinessTax[];
  selectedTaxId: Guid;
  isVatRegistered = false;
  discountForm: FormGroup;
  costForm: FormGroup;
  isFormValid: boolean = false;

  @Input() estimateId: Guid;
  isDiscountExceeds: boolean = false;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private estimatesService: EstimatesService,
    private settingService: SettingService,
    private injector: Injector,
    private commonService: CommonService
  ) {
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
    this.notify = this.injector.get<NotificationService>(NotificationService);
    this.router = this.injector.get<Router>(Router);
    this.store = this.injector.get<Store>(Store);
    this._Activatedroute = this.injector.get<ActivatedRoute>(ActivatedRoute);
    this.datepipe = this.injector.get<DatePipe>(DatePipe);
    this.dialog = this.injector.get<MatDialog>(MatDialog);
  }

  ngOnInit(): void {
    this.setForm();
    this.getTaskDetailList();
    this.getStripeAccount();
    setTimeout(() => {
      this.getEstimateSettings();
    }, 500);
    this.getClientsList();
    this.getBusinessTax();

    this.isDiscountCost = true;
    this.basicInfoSubscription =
      this.triggerEditEstimateBasicInfoData?.subscribe((data) => {
        if (data) {
          this.getEstimateSettings();
          this.editEstimate(data);
          setTimeout(() => {
            this.editDynamicColumnSettings(data.settings);
            this.editEstimateDetails(data);
          }, 500);
        }
      });

    this.triggerIsFormInvalid.subscribe((data) => {
      this.isFormValid = data;
    });
  }

  // 2.0 detail grid code start

  editEstimateDetails(data: any): void {
    if (data.estimateDetails && data.estimateDetails.length > 0) {
      this.resetForm();

      data.estimateDetails.forEach((item, i) => {
        this.estimateDetailArray.push(this.buildOrderItemsForm(item));
      });

      this.setDataSource(this.estimateDetailArray);
      this.calculateTotalAmount();
    } else {
      this.resetForm();
      this.createRow();
    }
  }

  buildOrderItemsForm(item: InvoiceDetail): FormGroup {
    return this.formBuilder.group({
      typeId: item.typeId,
      itemId: item.itemId,
      itemName: item.itemName,
      subItemId: item.subItemId,
      subItemName: item.subItemName,
      totalQuantity: item.totalQuantity ? item.totalQuantity : 0,
      price: item.price ? item.price : 0,
      amount: [{ value: item.amount, disabled: true }],
      universalId: item.universalId,
    });
  }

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

  getTaskByClientId(): void {
    this.store
      .dispatch(new GetTaskByClientId(this.clientId))
      .pipe(
        tap((res) => {
          this.taskListByClient = res.task.taskListByClient;
          this.taskDataByClient = this.taskListByClient;
        })
      )
      .subscribe();
  }

  getExpenseTasksList(index): void {
    this.store
      .dispatch(new GetExpenseByClientId(this.clientId))
      .pipe(
        tap((res) => {
          this.expenseTaskList = res.expense.expenseTaskUserList;
          this.expenseTaskData = this.expenseTaskList;

          for (let i = 0; i < this.estimateDetailArray.length; i++) {
            this.estimateDetailArray.at(index).get('subItemName')?.setValue('');
            this.estimateDetailArray
              .at(index)
              .get('totalQuantity')
              ?.setValue(null);
            this.estimateDetailArray.at(index).get('price')?.setValue(0);
            this.estimateDetailArray.at(index).get('amount')?.setValue('');
            if (i === index) {
              this.estimateDetailArray
                .at(i)
                .get('itemId')
                ?.setValue(this.expenseTaskList[0].expenseId);
              this.estimateDetailArray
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

  onTypeSelectionChange(event, index): void {
    this.selectedTypeId = event;
    this.selectedTypeIndex = index;
    for (const [
      currentIndex,
      control,
    ] of this.estimateDetailArray.controls.entries()) {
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
        this.getTaskByClientId();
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
    this.displayEstimateDetailColumns = array;

    this.isAllSelected = this.dynamicColumnList.every(function (item: any) {
      return item.isSelected === true;
    });

    this.isShowColumn = false;

    this.triggerDynamicColumnData.next(this.dynamicColumnList);
  }

  getClientsList(universalId?: Guid): void {
    this.store
      .dispatch(new GetAllClientsWithContact())
      .pipe(
        tap((res) => {
          this.clientList = res.client.clientList;
          this.clientId = universalId ?? this.clientList[0].universalId!;
          this.setClientDetails(universalId);
          if (this.clientId !== this.defaultGuidValue) {
            this.getTaskByClientId();
          }
        })
      )
      .subscribe();
  }

  onClientSelectionChange(val: any): void {
    const details = this.estimateDetailArray.getRawValue();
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
            this.clientList.forEach((item) => {
              if (item.universalId === val) {
                this.clientDetails = item;
              }
            });

            this.getTaskByClientId();
            this.setDetailForm(true);
          } else {
            this.setClientDetails(this.clientId);
          }
        });
    } else {
      this.clientId = val;
      this.setClientDetails(val);
    }
  }

  onJobSearch(event): void {
    this.taskListByClient = this.taskDataByClient;
    const taskSearhText = event.currentTarget.value;
    const selectedArray: TaskModelByClient[] = [];
    this.taskListByClient.forEach((item) => {
      if (item.name.includes(taskSearhText)) {
        selectedArray.push(item);
      }
    });
    if (taskSearhText) {
      this.taskListByClient = selectedArray;
    }
  }

  onJobSelectionChange(event, index): void {
    this.taskListByClient = this.taskDataByClient;
    const selectedOption = this.taskListByClient.find(
      (x) => x.name === event.option.value
    )?.taskId;
    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      this.estimateDetailArray.at(index).get('subItemName')?.setValue('');
      this.estimateDetailArray.at(index).get('totalQuantity')?.setValue(null);
      this.estimateDetailArray.at(index).get('price')?.setValue(0);
      this.estimateDetailArray.at(index).get('amount')?.setValue('');
      if (i === index) {
        this.estimateDetailArray.at(i).get('itemId')?.setValue(selectedOption);
      }
    }

    this.getAllSubTaskByTaskId(selectedOption, index);
  }

  getAllSubTaskByTaskId(taskId, index): void {
    this.store
      .dispatch(new GetAllSubTaskByTaskId(taskId))
      .pipe(
        tap((res) => {
          this.subTaskList[index] = res.task.subTaskList;
          this.subTaskData = this.subTaskList[index];
        })
      )
      .subscribe();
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
    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      this.estimateDetailArray.at(index).get('subItemName')?.setValue('');
      this.estimateDetailArray.at(index).get('totalQuantity')?.setValue(null);
      this.estimateDetailArray.at(index).get('price')?.setValue(0);
      this.estimateDetailArray.at(index).get('amount')?.setValue('');
      if (i === index) {
        this.estimateDetailArray.at(i).get('itemId')?.setValue(selectedOption);
      }
    }

    this.getExpenseNotes(selectedOption, index);
  }

  getExpenseNotes(expenseId, index): void {
    this.store
      .dispatch(new GetExpensesById(expenseId))
      .pipe(
        tap((res) => {
          for (let i = 0; i < this.estimateDetailArray.length; i++) {
            if (i === index) {
              this.estimateDetailArray
                .at(i)
                .get('subItemId')
                ?.setValue(expenseId);
              this.estimateDetailArray
                .at(index)
                .get('subItemName')
                ?.setValue(res.expense.expenseData.notes);
              this.estimateDetailArray
                .at(i)
                .get('totalQuantity')
                ?.setValue(res.expense.expenseData.numberOfUnits);
              this.estimateDetailArray
                .at(i)
                .get('price')
                ?.setValue(res.expense.expenseData.unitPrice);
              this.estimateDetailArray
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

  onSubtaskSearch(event, index): void {
    this.subTaskList[index] = this.subTaskData;
    const taskSearhText = event.currentTarget.value;
    const selectedArray: SubTaskModel[] = [];
    if (taskSearhText) {
      this.subTaskList[index] = selectedArray;
    }
  }

  onSubtaskSelection(event, index): void {
    this.subTaskList[index] = this.subTaskData;
    const selectedOption = this.subTaskList[index].find(
      (x) => x.name === event.option.value
    )?.universalId;
    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      if (i === index) {
        this.estimateDetailArray
          .at(i)
          .get('subItemId')
          ?.setValue(selectedOption);
        this.estimateDetailArray.at(i).get('price')?.setValue(0);
      }
    }
    this.onPriceKeyUp(0, index);
  }

  onQtyKeyUp(event: any, index: number): void {
    let qty = 0;
    const value = +event.target.value ? event.target.value : 1;
    if (value && value > 0) {
      qty = value;
    }

    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      if (i === index) {
        const price = +this.estimateDetailArray.at(i).get('price')?.value;
        if (qty > 0 || price > 0) {
          const amount = qty * price;
          this.estimateDetailArray.at(i).get('amount')?.setValue(amount);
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

    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      if (i === index) {
        const qty = +this.estimateDetailArray.at(i).get('totalQuantity')?.value
          ? this.estimateDetailArray.at(i).get('totalQuantity')?.value
          : 0;
        if (qty > 0 && price > 0) {
          const amount = qty * price;
          this.estimateDetailArray.at(i).get('amount')?.setValue(amount);
        } else {
          this.estimateDetailArray.at(i).get('amount')?.setValue('0');
        }
      }
    }
    this.calculateTotalAmount();
  }

  calculateTotalAmount(): void {
    this.subTotal = 0;
    this.totalAmount = 0;
    this.totalVatTax = 0;
    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      const amount = +this.estimateDetailArray.at(i).get('amount')?.value;
      if (amount) {
        this.subTotal += amount;
        this.taxCalculations();
        let calDiscount = 0;
        this.calculateDiscountCost(calDiscount, this.totalVatTax);
      }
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

  getEstimateSettings(): void {
    this.store
      .dispatch(new GetBusinessEstimate())
      .pipe(
        tap(() => {
          const estimateSettings = this.store.selectSnapshot(
            SettingsState.getBusinessEstimate
          );

          if (estimateSettings) {
            this.editDynamicColumnSettings(estimateSettings.settings);
            if (this.defaultGuidValue === this.estimateId) {
              this.estimateForm.controls.estimateId.setValue(
                estimateSettings.newEstimateNumber?.toString()
              );
              this.footerForm.controls.footer.setValue(
                estimateSettings.estimateFooter
              );
            }
            this.isEstimateAutoGenerated =
              estimateSettings.isEstimateIdAutoGenerated ?? false;

            if (this.isEstimateAutoGenerated) {
              this.estimateForm.controls.estimateId.disable();
            } else {
              this.estimateForm.controls.estimateId.enable();
            }
            this.setTaxDetails(estimateSettings);
          }
        })
      )
      .subscribe();
  }

  setTaxDetails(estimateSettings): void {
    if (this.estimateId === this.defaultGuidValue) {
      this.isVatRegistered = estimateSettings.isVatRegistered ?? false;
      this.selectedTaxId = estimateSettings.isVatRegistered
        ? estimateSettings.defaultTaxId!
        : this.defaultGuidValue;
      this.selectedTax = this.isVatRegistered
        ? this.businessTax.filter(
            (x) => x.universalId === this.selectedTaxId
          )[0]
        : null;
    }
  }

  editEstimate(data): void {
    this.dueDate = new Date(data.dueDate ?? new Date());

    this.estimateForm.patchValue({
      estimateDate: data.createdOn,
      estimateId: data.estimateNo,
      ref: data.ref,
      poId: data.poid,
      expiresOn: data.expiresDate,
    });

    this.footerForm.patchValue({
      footer: data.footer,
    });

    if (data.costAmount) {
      this.costValue = data.costAmount;
      this.costForm.controls.costName.setValue(data.costName);
      this.costForm.controls.costValue.setValue(data.costAmount);
      if (data.isCostInPercentage) {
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

    if (data.discountAmount) {
      this.discountedValue = data.discountAmount;
      this.discountForm.controls.discountName.setValue(data.discountName);
      this.discountForm.controls.discountValue.setValue(data.discountAmount);
      if (data.isDiscountInPercentage) {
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

    this.setTaxOnEdit(data);
    this.getClientsList(data.clientId);
  }

  setTaxOnEdit(data): void {
    if (data.taxId) {
      const estimateSettings = this.store.selectSnapshot(
        SettingsState.getBusinessEstimate
      );
      this.isVatRegistered = estimateSettings.isVatRegistered ?? false;
      this.selectedTaxId = data.taxId;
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
      this.isVatRegistered = false;
      this.selectedTaxId = this.defaultGuidValue;
      this.totalVatTax = 0;
      this.selectedTax = null;
    }
  }

  // 2.0 detail grid code end

  getStripeAccount(): void {
    this.settingService.getStripeList().subscribe((res: any) => {
      this.stripeList = {};
      if (res?.data) {
        this.stripeList = res.data;
      }
    });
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
        let index = this.displayEstimateDetailColumns.findIndex(
          (a) => a === value
        );
        this.displayEstimateDetailColumns.splice(index, 1);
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
        this.displayEstimateDetailColumns = array;
      } else {
        this.displayEstimateDetailColumns = ['closeButton'];
      }
    }

    this.dynamicColumnList = element.dynamicColumnList;
    this.isAllSelected = this.dynamicColumnList.every(function (item: any) {
      return item.isSelected === true;
    });
  }

  getExpenseTypeDetailList(event: any, index: number): any {
    this.selectedExpenseTypeId = event.value;
    this.selectedExpenseTypeIndex = index;
    return this.taskListByClient.find((x) => x.taskId === event.value)?.name;
  }

  getPaymentDue(): void {
    this.store
      .dispatch(new GetPaymentDueList())
      .pipe(
        tap(() => {
          this.dueTermsDatalist = this.store.selectSnapshot(
            PaymentDueState.getPaymentDue
          );
          this.estimateForm.controls.expiresOn.setValue(
            this.dueTermsDatalist[0].universalId
          );
        })
      )
      .subscribe();
  }

  onPaymentDueChange(event: any): void {
    const data = this.dueTermsDatalist.find(
      (x) => x.universalId === event.value
    );

    if (data?.dueType === 1 && data.name === 'Custom date') {
      this.dueDate = this.estimateForm.controls.dueDate.value;
    } else if (data?.dueType === 0 && data.dueInDays === null) {
      this.dueDate = new Date();
    } else if (data?.dueType === 0 && data.dueInDays && data.dueInDays > 0) {
      const date = new Date();
      date.setDate(date.getDate() + data.dueInDays);
      this.dueDate = date;
    } else if (
      data?.dueType === 1 &&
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

    if (this.estimateForm.controls.expiresOn.value === 2) {
      this.estimateForm.get('dueDate')?.addValidators(Validators.required);
    } else {
      this.estimateForm.get('dueDate')?.clearValidators();
    }
  }

  ngOnDestroy(): void {
    this.basicInfoSubscription?.unsubscribe();
  }

  setForm(): void {
    this.estimateBasicData = new Estimates();
    this.estimateForm = this.formBuilder.group({
      estimateDate: new FormControl<Date | null>(
        new Date(),
        Validators.required
      ),
      estimateId: new FormControl<string | null>('', Validators.required),
      ref: new FormControl<string | null>(''),
      poId: new FormControl<string | null>(''),
      expiresOn: new FormControl<Date | null>(new Date(), Validators.required),
    });

    this.footerForm = this.formBuilder.group({
      footer: new FormControl<string | null>(''),
    });

    this.clientForm = this.formBuilder.group({
      fullName: new FormControl<string | null>(''),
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

    this.setDetailForm(true);
  }

  setDetailForm(addNewRow: boolean): void {
    this.estimateDetailForm = new UntypedFormGroup({
      estimateDetailArray: new UntypedFormArray([]),
    });

    this.estimateDetailArray = this.estimateDetailForm.get(
      'estimateDetailArray'
    ) as UntypedFormArray;
    this.setDataSource(this.estimateDetailArray);
    if (addNewRow) {
      this.createRow();
    }
  }

  get getFormControls(): any {
    return this.estimateForm.controls;
  }

  onDeleteEstimateDetail(index: number, ele: any): void {
    this.estimateDetailArray = this.estimateDetailForm.get(
      'estimateDetailArray'
    ) as UntypedFormArray;
    if (this.estimateDetailArray.length > 1)
      this.estimateDetailArray.removeAt(index);

    this.setDataSource(this.estimateDetailArray);
    if (this.estimateDetailArray.controls.length === 0) {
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
    this.estimateDetailArray.markAsDirty();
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

  getEstimateDetails(id: number): void {
    this.estimatesService.getEstimateDetailById(id).subscribe((res) => {
      this.estimateDetailList = res;
      this.estimateDetailArray = this.estimateDetailForm.get(
        'estimateDetailArray'
      ) as UntypedFormArray;
      this.estimateDetailList.forEach((item) => {
        this.estimateDetailArray.push(this.buildEstimateDetailForm(item));
      });
      this.setDataSource(this.estimateDetailArray);

      this.createRow();
    });
  }

  getTaskDetailList(): void {
    this.store
      .dispatch(new GetAllTasks())
      .pipe(
        tap(() => {
          this.taskData = this.taskList;
        })
      )
      .subscribe();
  }

  createItem(): FormGroup {
    return this.formBuilder.group({
      universalId: new FormControl<Guid | null>(this.defaultGuidValue),
      estimateId: new FormControl<Guid | null>(this.defaultGuidValue),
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

  createRow(): void {
    this.estimateDetailArray = this.estimateDetailForm.get(
      'estimateDetailArray'
    ) as UntypedFormArray;
    this.estimateDetailArray.push(this.createItem());
    this.setDataSource(this.estimateDetailArray);
  }

  addNewRow(): void {
    this.createRow();
  }

  buildEstimateDetailForm(item: EstimateDetail): FormGroup {
    return this.formBuilder.group({
      type: item.type,
      projectName: item.projectName,
      taskDescription: item.taskDescription,
      hoursAndQuantity: item.hoursAndQuantity,
      price: item.price,
      amount: item.amount,
      universalId: item.universalId,
    });
  }

  resetForm(): void {
    const frmArray = this.estimateDetailForm.get(
      'estimateDetailArray'
    ) as UntypedFormArray;
    frmArray.clear();
  }

  setDataSource(array: UntypedFormArray): void {
    this.tableDataSource = new MatTableDataSource(array.controls);
  }

  onEditClientDetails(): void {
    const tiggerValue = {
      componentName: ModuleName.Clients,
      linkText: BackLinkText.Estimate,
      clientId: this.clientForm.controls.fullName.value,
    };
    this.editClientClick.emit(tiggerValue);
    this.store
      .dispatch(new SetClientId(this.clientForm.controls.fullName.value ?? 0))
      .subscribe();
  }

  onEditCompanyDetails(): void {
    this.triggerSettingsBasicInfo.emit();
  }

  editEstimateSettings(): void {
    this.editEstimateSettingClick.emit();
  }

  onTaskSearch(event: any): void {
    this.taskList = this.taskData;
    const taskSearhText = event.currentTarget.value;
    const selectedArray: TaskModel[] = [];
    if (taskSearhText) {
      this.taskList = selectedArray;
    }
  }

  onTaskSelection(event: any, index: number): void {
    this.taskList = this.taskData;
    const selectedOption = this.taskList.find(
      (x) => x.name === event.option.value
    )?.universalId;
    const defaultPrice = 0;
    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      if (i === index) {
        this.estimateDetailArray.at(i).get('taskId')?.setValue(selectedOption);
        this.estimateDetailArray.at(i).get('price')?.setValue(defaultPrice);
      }
    }
    this.onPriceKeyUp(defaultPrice, index);
  }

  validationDates(): void {
    let d1 = this.datepipe.transform(
      this.estimateForm.controls.estimateDate.value,
      'yyyy-MM-dd'
    );
    let d2 = this.datepipe.transform(
      this.estimateForm.controls.expiresOn.value,
      'yyyy-MM-dd'
    );
    if ((d1 !== null ? d1 : 0) > (d2 !== null ? d2 : 0)) {
      this.estimateForm.controls.expiresOn.setValue(
        this.estimateForm.controls.estimateDate.value
      );
    }
  }

  showstripeAccount(): void {
    this.showStripeAccounts = !this.showStripeAccounts;
  }

  showCardlessAccount(): void {
    this.showCardlessAccounts = !this.showCardlessAccounts;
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

  showAllTaxes(): void {
    this.showshowAllTaxes = !this.showshowAllTaxes;
  }

  onDiscountTypeSelection(event: any): void {
    this.discountForm.controls.discountValue.setValue('');
    this.discountedValue = 0;
    if (event.value == '0') {
      this.selectedDiscountType = DiscountType.Euro;
    }
    if (event.value == '1') {
      this.selectedDiscountType = DiscountType.Percentage;
    }
  }

  onCostTypeSelection(event: any): void {
    this.costForm.controls.costValue.setValue('');
    this.costValue = 0;
    if (event.value == '0') {
      this.selectedCostType = DiscountType.Euro;
    }
    if (event.value == '1') {
      this.selectedCostType = DiscountType.Percentage;
    }
  }

  onAddDiscountValue(): void {
    this.discountedValue = Number(
      this.discountForm.controls.discountValue.value
    );
  }

  onAddCostValue(): void {
    this.costValue = Number(this.costForm.controls.costValue.value);
  }
  onDiscountAdd(): void {
    let calDiscount = 0;
    let subTotal = 0;
    for (let i = 0; i < this.estimateDetailArray.length; i++) {
      const amount = +this.estimateDetailArray.at(i).get('amount')?.value;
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

  onCostAdd(): void {
    this.isCostRateAdded = true;
    this.calculateTotalAmount();
    this.showCostSection = false;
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

  saveBusinessFeesSettingByModuleId(
    columnData: any,
    res: any,
    isExit: boolean
  ): void {
    const dynamicColumnDetailModel: DynamicColumnDetailModel = {
      moduleId: this.moduleId,
      entityId: res.estimates.estimateId,
      settings: columnData,
    };

    this.store
      .dispatch(new SaveBusinessFeesSettingByModuleId(dynamicColumnDetailModel))
      .subscribe(() => {
        localStorage.removeItem('EstimateData');
        if (res.estimates.estimateId !== 0) {
          this.triggerSaveAllTabs.emit();
          if (this.estimateId !== this.defaultGuidValue) {
            this.highlightRow.sortBy = SortOrdering.updatedOn;
          } else {
            this.highlightRow.sortBy = SortOrdering.createdOn;
          }
          this.triggerReloadSideList.emit();
          this.highlightRow.isHighlighted = true;
          if (isExit) {
            this.router.navigate([RoutingPath.estimates]);
          }
          this.notify.success(
            NotificationHeader.success,
            NotificationTextMessage.successMessage
          );
          this.estimateId = res.estimates.estimateId;
          this.store
            .dispatch(
              new SetEstimateId(
                res.estimates.estimateId ?? this.defaultGuidValue
              )
            )
            .subscribe();
        } else {
          this.notify.error(
            NotificationHeader.error,
            NotificationTextMessage.errorMessage
          );
        }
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
    return item;
  }

  singleColumnSelection(value: any): void {
    this.columnDetails.forEach((element) => {
      if (value === element.value) {
        this.displayEstimateDetailColumns.splice(element.id, 0, value);
        this.displayEstimateDetailColumns.sort((a, b) => {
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

  setClientDetails(universalId?: Guid): void {
    if (universalId) {
      this.clientList.forEach((item) => {
        if (item.universalId === universalId) {
          this.clientId = universalId;
          this.clientForm.controls.fullName.setValue(universalId);
          this.clientDetails = item;
        }
      });
    } else if (this.clientId !== this.defaultGuidValue) {
      this.clientList.forEach((item) => {
        if (item.universalId === this.clientId) {
          this.clientForm.controls.fullName.setValue(this.clientId);
          this.clientDetails = item;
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

  checkDetailsValidation(): boolean {
    let isValid = true;

    this.estimateDetailArray?.getRawValue().forEach((x, i) => {
      if (this.estimateDetailArray.controls[i].invalid) {
        isValid = false;
      }
    });

    return isValid;
  }
}
