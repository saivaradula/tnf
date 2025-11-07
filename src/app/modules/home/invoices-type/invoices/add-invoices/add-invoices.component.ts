import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Injector,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CommonNotificationText,
  DiscountType,
  InvoiceAction,
  ModuleName,
  Modules,
  NotificationTextMessage,
  RecurringStatus,
  RecurringType,
  RoutingPath,
  ScheduleSubPeriod,
  ScheduleType,
} from '@app/core/enums';
import {
  DynamicColumnDetailModel,
  GlobalComponent,
  InvoiceBasicInfo,
  InvoiceHistoryModel,
  MainListParameters,
  RecurringSchedule,
  ReminderTypeModel,
} from '@app/core/models';
import {
  CommonService,
  InvoicesService,
  NotificationService,
} from '@app/core/services';
import { AddClosePopupComponent } from '@app/core/shared/components';
import {
  GetInvoiceByUniversalId,
  GetInvoicePaymentsDetailList,
  GetInvoiceRecentHistory,
  GetPaymentByPaymentId,
  GetReminderType,
  GetSelectedReminderType,
  InvoiceState,
  SaveBusinessFeesSettingByModuleId,
  SaveInvoice,
  SaveInvoiceScheduleSetting,
  SaveReminder,
  SetDefaultInvoiceId,
  SetInvoiceId,
  SettingsState,
} from '@app/core/store';
import { InvoicesSettingsComponent } from '@app/modules/home/settings';
import { Select, Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { InvoiceBasicInfoComponent } from './invoice-basic-info/invoice-basic-info.component';
import { InvoiceScheduleComponent } from './invoice-schedule/invoice-schedule.component';
@Component({
  selector: 'app-add-invoices',
  templateUrl: './add-invoices.component.html',
  styleUrls: ['./add-invoices.component.scss'],
})
export class AddInvoicesComponent implements OnInit {
  isHideSideList = false;
  headerText = '';
  invoiceBasicData: InvoiceBasicInfo;
  scheduleData: RecurringSchedule;
  datepipe: DatePipe;
  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  invoiceId = this.defaultGuidValue;
  listParameters: MainListParameters = new MainListParameters();

  showSendForm = false;
  showRecordForm = false;
  showReminderForm = false;
  showNoteForm = false;
  showInvoiceSettingsForm = false;
  showClientEdit = false;

  triggerInvoiceId: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerEditInvoiceBasicInfoData: Subject<any> = new Subject<any>();
  triggerEditInvoiceScheduleData: Subject<any> = new Subject<any>();
  triggerInvoiceRecordPaymentData: BehaviorSubject<any> =
    new BehaviorSubject<any>(null);
  triggerLoadTimeLineData: BehaviorSubject<any> = new BehaviorSubject<any>(
    null
  );

  @ViewChild(InvoiceBasicInfoComponent, { static: false })
  basicInfoDetails;

  @ViewChild(InvoicesSettingsComponent, { static: false })
  invoiceSettingDetails;

  @ViewChild(InvoiceScheduleComponent, { static: false })
  invoiceScheduleDetails;

  //////////////////////////////

  isInvoiceTab = true;
  isShowSideListAction = false;
  istoggleSideList = true;
  isExpandAll = false;
  isViewMode = false;
  isReminderDirty = false;
  isRecurring = false;
  isExit = false;
  previewForm = false;
  isRecurringEnded = false;
  moduleName = ModuleName.Invoice;
  moduleId = Modules.Invoice;

  clientId: number;

  invoiceHistoryData: InvoiceHistoryModel;
  reminderTypeList: Array<ReminderTypeModel>;
  reminderDataList: Array<ReminderTypeModel>;
  invoiceIds: Guid[];
  commonNotificationText = CommonNotificationText;

  @Input()
  triggerEditPayment: Observable<any>;

  @Input()
  openInvoice: Observable<any>;

  @Input()
  closeClick: Observable<any>;

  @Input()
  openInvoicePayment: Observable<any>;

  @Input()
  isShowDelete: boolean;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  @Output()
  readonly reloadSideList = new EventEmitter<any>();

  triggerEditInvoiceSettingData: BehaviorSubject<any> =
    new BehaviorSubject<any>(null);
  triggerSaveInvoiceSetting: Subject<boolean> = new Subject<boolean>();
  triggerCancelInvoiceSetting: Subject<any> = new Subject<any>();
  triggerLoadInvoiceData: Subject<any> = new Subject<any>();

  triggerIsFormInvalid: BehaviorSubject<any> = new BehaviorSubject<any>(false);
  triggerEditClientData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerSaveClient: Subject<any> = new Subject<any>();
  triggerCancelClient: Subject<any> = new Subject<any>();
  subscriptionRouting: Subscription;
  subscriptionRoutingForBack: Subscription;
  router: Router;
  notify: NotificationService;
  invoiceService: InvoicesService;
  store: Store;
  dialog: MatDialog;
  spinner: NgxSpinnerService;
  commonService: CommonService;
  @Select(InvoiceState.getInvoicePayments)
  invoicePaymentData$: Observable<Array<any>>;
  constructor(
    private _Activatedroute: ActivatedRoute,
    private injector: Injector,
    public globalComponent: GlobalComponent
  ) {
    this.router = this.injector.get<Router>(Router);
    this.notify = this.injector.get<NotificationService>(NotificationService);
    this.invoiceService = this.injector.get<InvoicesService>(InvoicesService);
    this.datepipe = this.injector.get<DatePipe>(DatePipe);
    this.store = this.injector.get<Store>(Store);
    this.dialog = this.injector.get<MatDialog>(MatDialog);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
    this.commonService = this.injector.get<CommonService>(CommonService);
  }

  ngOnInit(): void {
    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        setTimeout(() => {
          this.accordion.openAll();
          this.isExpandAll = false;
        }, 1000);
        const currentUrl = this._Activatedroute.snapshot['_routerState'].url
          .split('/')
          .pop();

        this.isRecurring = currentUrl.includes('addRecurringInvoice');

        this.showInvoiceSettingsForm = false;
        this.showClientEdit = false;
        this.showNoteForm = false;
        this.showSendForm = false;
        this.showRecordForm = false;
        this.showReminderForm = false;
        this.isRecurringEnded = false;
        if (params.keys.length > 0) {
          this.invoiceId = Buffer.from(
            params.get('id')!,
            'base64'
          ).toString() as unknown as Guid;
          if (params.keys.length > 1) {
            this.isViewMode =
              Buffer.from(params.get('view')!, 'base64').toString() === 'true'
                ? true
                : false;
          } else {
            this.isViewMode = false;
          }
          this.triggerInvoiceId.next({
            invoiceId: this.invoiceId,
            moduleId: this.moduleId,
          });
          this.editInvoice();
        } else {
          this.invoiceId = Guid.EMPTY as unknown as Guid;
          this.headerText = 'Add New Invoice';
        }
      }
    );
    this.paymentEditDeleteTrigger();
  }

  paymentEditDeleteTrigger(): void {
    this.invoiceService.paymentEdit.subscribe((res) => {
      if (res) {
        this.showRecordForm = true;
        this.triggerLoadTimeLineData.next(res);
      }
    });

    this.invoiceService.paymentDelete.subscribe((res) => {
      if (res) {
        this.getInvoiceRecentHistory();
        this.triggerLoadTimeLineData.next(res);
      }
    });

    if (this.invoiceId !== (Guid.EMPTY as unknown as Guid)) {
      this.invoicePaymentData$.subscribe((res) => {
        if (res.length) {
          this.isViewMode = true;
        } else {
          this.isViewMode = false;
        }
      });
    }
  }

  editInvoice(): void {
    setTimeout(() => {
      this.getInvoiceRecentHistory();
      this.getInvoicePaymentDetails();
      this.getReminderType();

      this.store
        .dispatch(new GetInvoiceByUniversalId(this.invoiceId))
        .subscribe((res) => {
          this.headerText = `${res.invoice.invoiceData.invoiceNo}`;
          this.triggerEditInvoiceBasicInfoData.next(res.invoice.invoiceData);
          this.triggerEditInvoiceScheduleData.next(res.invoice.invoiceData);
          this.triggerLoadTimeLineData.next(null);
          if (res.invoice.invoiceData.isRecurring) {
            this.isRecurringEnded =
              res.invoice.invoiceData.recurringStatus ===
              RecurringStatus['Inactive (ended)'];
          }
        });
    }, 1000);
  }

  getParamter(): any {
    const queryParams = {
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      universalId: this.invoiceId,
    };

    return queryParams;
  }

  getInvoicePaymentDetails(): void {
    this.store
      .dispatch(new GetInvoicePaymentsDetailList(this.getParamter()))
      .subscribe();
  }

  onNoteCloseClick(): void {
    this.showNoteForm = false;
    this.isExpandAll = false;
    this.ngOnInit();
  }

  onSendEmailCloseClick(): void {
    this.showSendForm = false;
    this.isExpandAll = false;
    this.ngOnInit();
  }

  onRecordPaymentCloseClick(): void {
    this.showRecordForm = false;
    this.isExpandAll = false;
    this.ngOnInit();
  }

  onReminderCloseClick(): void {
    this.showReminderForm = false;
    this.isExpandAll = false;
    this.ngOnInit();
  }

  getInvoiceRecentHistory(): void {
    this.store
      .dispatch(new GetInvoiceRecentHistory(this.invoiceId))
      .pipe(
        tap((res) => {
          this.invoiceHistoryData = res.invoice.invoiceHistoryModel;
        })
      )
      .subscribe();
  }

  getReminderType(): void {
    this.store.dispatch(new GetReminderType()).subscribe((res) => {
      this.getSelectedReminderType(res.invoice.reminderTypeModel);
    });
  }

  getSelectedReminderType(reminderType: Array<ReminderTypeModel>): void {
    this.store
      .dispatch(new GetSelectedReminderType(this.invoiceId, reminderType))
      .subscribe((res) => {
        this.reminderTypeList = res.invoice.reminderTypeModel;
      });
  }

  setInvoiceID(): void {
    this.store
      .dispatch(new SetInvoiceId(this.invoiceId ?? this.defaultGuidValue))
      .subscribe();
  }

  showSideListAction(val: boolean): void {
    this.isShowSideListAction = val;
    this.showInvoiceSettingsForm = false;
    this.showClientEdit = false;
  }

  onSaveClient(): void {
    this.triggerSaveClient.next(this.isExit);
  }

  onCancelClient() {
    this.triggerCancelClient.next();
  }

  onSaveInvoiceSetting(): void {
    this.triggerSaveInvoiceSetting.next(this.isExit);
  }

  onCancelInvoiceSetting(): void {
    this.triggerCancelInvoiceSetting.next();
  }

  onSave(isExit: boolean): void {
    if (
      this.basicInfoDetails.clientForm.invalid ||
      this.basicInfoDetails.invoiceForm.invalid ||
      this.basicInfoDetails.discountForm.invalid ||
      this.basicInfoDetails.costForm.invalid ||
      this.basicInfoDetails.footerForm.invalid ||
      this.basicInfoDetails.invoiceDetailForm.invalid
    ) {
      this.commonService.addValidation(this.basicInfoDetails.clientForm);
      this.commonService.addValidation(this.basicInfoDetails.invoiceForm);
      this.commonService.addValidation(this.basicInfoDetails.discountForm);
      this.commonService.addValidation(this.basicInfoDetails.costForm);
      this.commonService.addValidation(this.basicInfoDetails.footerForm);
      this.commonService.addValidation(this.basicInfoDetails.invoiceDetailForm);
      this.triggerIsFormInvalid.next(true);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (
        this.dataSubmit() &&
        (this.basicInfoDetails?.clientForm.dirty ||
          this.basicInfoDetails?.invoiceForm.dirty ||
          this.basicInfoDetails?.discountForm.dirty ||
          this.basicInfoDetails?.costForm.dirty ||
          this.basicInfoDetails?.footerForm.dirty ||
          this.basicInfoDetails?.invoiceDetailArray.dirty)
      ) {
        this.onInvoiceSave(isExit);
      }

      if (this.invoiceScheduleDetails?.scheduleForm.dirty) {
        this.onInvoiceSchedule(isExit);
      }

      if (this.isReminderDirty) {
        this.onInvoiceSaveReminder(isExit);
      }
    }
  }

  submitInvoiceBasicData(): void {
    const details = this.basicInfoDetails.invoiceDetailArray.getRawValue();
    for (let value of details) {
      const qty = value.totalQuantity;
      if (!qty) {
        value.totalQuantity = 0;
      }
    }
    this.invoiceBasicData = {
      universalId: this.invoiceId,
      clientId: this.basicInfoDetails.clientForm.controls.fullName.value,
      userId: this.globalComponent.getLoggedInUserId(),
      invoiceNo: this.basicInfoDetails.invoiceForm.controls.invoiceId.value,
      invoiceDate:
        this.datepipe
          .transform(
            this.basicInfoDetails.invoiceForm.controls.titleStartDate.value,
            'yyyy-MM-dd'
          )
          ?.toString() ?? '',
      dueDate:
        this.basicInfoDetails.invoiceForm.controls.paymentDue.value === 2
          ? this.datepipe
              .transform(
                this.basicInfoDetails.invoiceForm.controls.dueDate.value,
                'yyyy-MM-dd'
              )
              ?.toString()
          : this.datepipe
              .transform(this.basicInfoDetails.dueDate, 'yyyy-MM-dd')
              ?.toString(),
      paymentDueTermsId:
        this.basicInfoDetails.invoiceForm.controls.paymentDue.value,
      totalAmount: this.basicInfoDetails.totalAmount,
      paidAmount: 0,
      externalEstimateId:
        this.basicInfoDetails.invoiceForm.controls.estimateId.value,
      status: InvoiceAction.Draft,
      invoiceDetails:
        !this.basicInfoDetails.invoiceDetailForm.invalid && details.length > 0
          ? details
          : [],
      isRecurring: this.isRecurring,
      footer: this.basicInfoDetails.footerForm.controls.footer.value,
      isCapiumPayPayment:
        this.basicInfoDetails.footerForm.controls.capipayPayment.value,
      isSaveAndSend: false,
      discountName:
        this.basicInfoDetails.discountForm.controls.discountName.value,
      discountAmount: this.basicInfoDetails.discountedValue,
      isDiscountInPercentage:
        this.basicInfoDetails.selectedDiscountType === DiscountType.Percentage
          ? true
          : false,
      costName: this.basicInfoDetails.costForm.controls.costName.value,
      costAmount: this.basicInfoDetails.costValue,
      isCostInPercentage:
        this.basicInfoDetails.selectedCostType === DiscountType.Percentage
          ? true
          : false,
      invoiceTaxes: this.basicInfoDetails.appliedTaxListAmt,
      isTrackable: this.basicInfoDetails.isTrackable ?? false,
    };
  }

  submitScheduleData(): void {
    this.scheduleData = {
      universalId: this.invoiceId,
      firstRecurrenceDate:
        this.datepipe.transform(
          this.invoiceScheduleDetails?.scheduleForm.controls.startDate.value,
          'yyyy-MM-dd'
        ) ?? null,
      endRecurrenceDate:
        this.invoiceScheduleDetails?.scheduleForm.controls.scheduleType
          .value === ScheduleType.On
          ? this.datepipe.transform(
              this.invoiceScheduleDetails?.scheduleForm.controls.endDate.value,
              'yyyy-MM-dd'
            )
          : null,
      maxNumOfOccurrences:
        this.invoiceScheduleDetails?.scheduleForm.controls.scheduleType
          .value === ScheduleType.After
          ? +this.invoiceScheduleDetails?.scheduleForm.controls
              .maxNumOfOccurrences.value
          : 0,
      separationCount:
        this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
          .value === RecurringType.Custom
          ? +this.invoiceScheduleDetails?.scheduleForm.controls.separationCount
              .value
          : 0,
      recurringTypeId:
        +this.invoiceScheduleDetails?.scheduleForm.controls.recurringType.value,
      dayOfWeek: this.getDayOfWeek(),
      dayOfMonth: this.getDayOfMonth(),
      monthOfYear: this.getMonthOfYear(),
      recurringEndTypeId:
        this.invoiceScheduleDetails?.scheduleForm.controls.scheduleType.value,
      subRecurringTypeId:
        this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
          .value === RecurringType.Custom
          ? this.invoiceScheduleDetails?.scheduleForm.controls.scheduleSubPeriod
              .value
          : null,
    };
  }

  getDayOfWeek() {
    return this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
      .value === RecurringType.Weekly ||
      (this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
        .value === RecurringType.Custom &&
        this.invoiceScheduleDetails?.scheduleForm.controls.scheduleSubPeriod
          .value === ScheduleSubPeriod.Week)
      ? +this.invoiceScheduleDetails?.scheduleForm.controls.dayOfWeek.value
      : null;
  }

  getDayOfMonth() {
    return this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
      .value === RecurringType.Monthly ||
      this.invoiceScheduleDetails?.scheduleForm.controls.recurringType.value ===
        RecurringType.Yearly ||
      (this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
        .value === RecurringType.Custom &&
        (this.invoiceScheduleDetails?.scheduleForm.controls.scheduleSubPeriod
          .value === ScheduleSubPeriod.Month ||
          this.invoiceScheduleDetails?.scheduleForm.controls.scheduleSubPeriod
            .value === ScheduleSubPeriod.Year))
      ? +this.invoiceScheduleDetails?.scheduleForm.controls.dayOfMonth.value
      : null;
  }

  getMonthOfYear() {
    return this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
      .value === RecurringType.Yearly ||
      (this.invoiceScheduleDetails?.scheduleForm.controls.recurringType
        .value === RecurringType.Custom &&
        this.invoiceScheduleDetails?.scheduleForm.controls.scheduleSubPeriod
          .value === ScheduleSubPeriod.Year)
      ? +this.invoiceScheduleDetails?.scheduleForm.controls.monthOfYear.value
      : null;
  }

  dataSubmit(): boolean {
    this.spinner.show();

    try {
      this.submitInvoiceBasicData();
      this.submitScheduleData();
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onInvoiceSave(isExit): void {
    this.store
      .dispatch(new SaveInvoice(this.invoiceBasicData))
      .pipe()
      .subscribe(
        (res) => {
          if (res?.invoice.isSuccess) {
            this.saveBusinessInvoiceSettings(res, isExit);
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.commonService.onFailure(err.message);
        }
      );
  }

  onInvoiceSaveReminder(isExit): void {
    this.spinner.show();
    this.reminderDataList = [];
    this.reminderTypeList.forEach((x) => {
      this.reminderDataList.push({
        id: x.id,
        typeId: x.typeId,
        name: x.name,
        isActive: x.isActive,
      });
    });

    if (this.reminderDataList.length > 0) {
      this.store
        .dispatch(new SaveReminder(this.invoiceId, this.reminderDataList))
        .subscribe(
          (res) => {
            if (res !== undefined) {
              this.onSuccesResponse(isExit);
            } else {
              this.commonService.onFailure(
                NotificationTextMessage.errorMessage
              );
            }
          },
          (err) => {
            this.spinner.hide();
            this.commonService.onFailure(err.message);
          }
        );
    }
  }

  onInvoiceSchedule(isExit): void {
    this.store
      .dispatch(new SaveInvoiceScheduleSetting(this.scheduleData))
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.onSuccesResponse(isExit);
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.spinner.hide();
          this.commonService.onFailure(err.message);
        }
      );
  }

  onSuccesResponse(isExit): void {
    if (!isExit) {
      this.setHighlightData(isExit);
      this.onCancel(true);
      this.commonService.onEditRouting(this.moduleId, this.invoiceId);
      this.reloadSideList.emit();
    } else {
      this.setHighlightData(isExit);
      this.onCancel(false);
      this.commonService.onListRouting(this.moduleId);
    }
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
  }

  setHighlightData(isExit: boolean): void {
    this.commonService.setHighlightData(
      this.invoiceId,
      isExit,
      Modules.Invoice,
      RoutingPath.addInvoice
    );
  }

  onSendClick(): void {
    this.showSendForm = true;
  }

  onReminderClick(): void {
    this.showReminderForm = true;
  }

  onRecordPaymentClick(): void {
    this.triggerLoadTimeLineData.next(null);
    this.showRecordForm = true;
  }

  onAddNoteClick(): void {
    this.showNoteForm = true;
  }

  onReminderTypeChecked(): void {
    this.isReminderDirty = true;
  }

  editInvoiceSetting(): void {
    this.showInvoiceSettingsForm = true;
  }

  editClient(event): void {
    if (event.componentName == ModuleName.Clients) {
      const data = {
        isHideSideList: true,
        clientId: event.clientId,
      };
      this.triggerEditClientData.next(data);
    }
    this.showClientEdit = true;
  }

  onBackLinkClick(): void {
    this.showInvoiceSettingsForm = false;
    this.showClientEdit = false;
    this.showNoteForm = false;
    this.ngOnInit();
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }

  cancelSelection(): void {
    this.showInvoiceSettingsForm = false;
  }

  toggleSideList(): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  getInvoiceId(data: any): void {
    this.invoiceIds = [];
    this.invoiceIds.push(data);
  }

  dataToSubmit(): void {
    this.reminderDataList = [];
    this.reminderTypeList.forEach((x) => {
      if (x.isActive) {
        this.reminderDataList.push({
          id: x.id,
          typeId: x.typeId,
          name: x.name,
          isActive: x.isActive,
        });
      }
    });
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }

  onCancel(isCancelClick: boolean): void {
    this.invoiceId =
      this.store.selectSnapshot(InvoiceState.getInvoiceId) ??
      this.defaultGuidValue;
    if (isCancelClick && this.invoiceId !== (Guid.EMPTY as unknown as Guid)) {
      this.editInvoice();
    } else {
      this.invoiceId = Guid.EMPTY as unknown as Guid;
      this.isReminderDirty = false;
      this.ngOnInit();
      this.store.dispatch(SetDefaultInvoiceId);
      this.basicInfoDetails.ngOnInit();
    }
  }

  editPaymentClick(universalId): void {
    this.store
      .dispatch(new GetPaymentByPaymentId(universalId))
      .pipe(
        tap(() => {
          const paymentData = this.store.selectSnapshot(
            InvoiceState.getPaymentData
          );
          this.showRecordForm = true;
          this.triggerInvoiceRecordPaymentData.next(paymentData);
        })
      )
      .subscribe();
  }

  saveBusinessInvoiceSettings(res, isExit): void {
    let columnData: any[] = [];
    if (this.invoiceId === this.defaultGuidValue) {
      columnData = this.store.selectSnapshot(
        SettingsState.getBusinessFeesSetting
      );
      columnData.forEach((element) => {
        element.id = 0;
      });
    } else {
      const invoiceData = this.store.selectSnapshot(
        InvoiceState.getInvoiceData
      );

      columnData = invoiceData.settings!;
    }
    if (columnData) {
      this.saveBusinessFeesSettingByModuleId(columnData, res, isExit);
    }
  }

  saveBusinessFeesSettingByModuleId(columnData, res, isExit) {
    const dynamicColumnDetailModel: DynamicColumnDetailModel = {
      moduleId: this.moduleId,
      entityId: res.invoice.invoiceId,
      settings: columnData,
    };
    this.store
      .dispatch(new SaveBusinessFeesSettingByModuleId(dynamicColumnDetailModel))
      .subscribe(
        (res) => {
          if (res?.invoice.isSuccess) {
            this.onSuccesResponse(isExit);
            this.invoiceId = res.invoice.invoiceId;
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.commonService.onFailure(err.message);
        }
      );
  }

  onInvoicePreview(): void {
    this.previewForm = true;
    this.store
      .dispatch(new SetInvoiceId(this.invoiceId ?? this.defaultGuidValue))
      .subscribe();
  }

  onPreviewCloseClick(): void {
    this.previewForm = false;
    this.showSendForm = false;
    this.ngOnInit();
  }

  onPreviewSendClick(id): void {
    this.invoiceId = id;
    this.showSendForm = true;
    this.previewForm = false;
  }
}
