import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Injector,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import { ActivatedRoute } from '@angular/router';
import {
  ActionType,
  DiscountType,
  InvoiceAction,
  ModuleName,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
  RecurringInvoiceAction,
  RecurringType,
  RoutingPath,
  ScheduleSubPeriod,
  ScheduleType,
} from '@app/core/enums';
import {
  DynamicColumnDetailModel,
  GlobalComponent,
  MainListParameters,
  RecurringInvoiceBasicInfo,
  RecurringSchedule,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import { AddClosePopupComponent } from '@app/core/shared/components';
import {
  GetInvoiceByUniversalId,
  InvoiceState,
  RecurringInvoiceState,
  SaveBusinessFeesSettingByModuleId,
  SaveRecurringInvoice,
  SaveRecurringInvoiceScheduleSetting,
  SetDefaultInvoiceId,
  SettingsState,
  UpdateRecurringInvoiceStatus,
} from '@app/core/store';
import { InvoicesSettingsComponent } from '@app/modules/home/settings';
import { Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RecurringInvoiceBasicInfoComponent } from './recurring-invoice-basic-info/recurring-invoice-basic-info.component';
import { RecurringInvoiceScheduleComponent } from './recurring-invoice-schedule/recurring-invoice-schedule.component';
@Component({
  selector: 'app-add-recurring-invoices',
  templateUrl: './add-recurring-invoices.component.html',
  styleUrls: ['./add-recurring-invoices.component.scss'],
})
export class AddRecurringInvoicesComponent implements OnInit {
  isShowSideListAction = false;
  istoggleSideList = true;
  isExpandAll = false;
  isViewMode = false;
  showInvoiceSettingsForm = false;
  showClientEdit = false;
  showNoteForm = false;
  moduleId = Modules.RecurringInvoice;
  modules = Modules;
  isExit = false;
  listParameters: MainListParameters = new MainListParameters();
  subscriptionRouting: Subscription;
  notifier: NotificationService;
  commonService: CommonService;
  spinner: NgxSpinnerService;
  store: Store;
  datepipe: DatePipe;
  isHideSideList = false;
  headerText = '';
  recurringInvoiceBasicData: RecurringInvoiceBasicInfo;
  scheduleData: RecurringSchedule;
  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  recurringInvoiceId = this.defaultGuidValue;
  recurringInvoiceIds: Guid[];
  isRecurring = true;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  @ViewChild(RecurringInvoiceBasicInfoComponent, { static: false })
  basicInfoDetails;

  @ViewChild(InvoicesSettingsComponent, { static: false })
  invoiceSettingDetails;

  @ViewChild(RecurringInvoiceScheduleComponent, { static: false })
  recurringInvoiceScheduleDetails;

  @Output()
  readonly reloadSideList = new EventEmitter<any>();

  triggerLoadTimeLineData: BehaviorSubject<any> = new BehaviorSubject<any>(
    null
  );
  triggerEditInvoiceSettingData: BehaviorSubject<any> =
    new BehaviorSubject<any>(null);
  triggerSaveInvoiceSetting: Subject<boolean> = new Subject<boolean>();
  triggerCancelInvoiceSetting: Subject<any> = new Subject<any>();
  triggerEditClientData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerSaveClient: Subject<any> = new Subject<any>();
  triggerCancelClient: Subject<any> = new Subject<any>();
  triggerEditRecurringInvoiceBasicInfoData: Subject<any> = new Subject<any>();
  triggerEditRecurringInvoiceScheduleData: Subject<any> = new Subject<any>();
  triggerIsFormInvalid: BehaviorSubject<any> = new BehaviorSubject<any>(false);

  constructor(
    private _Activatedroute: ActivatedRoute,
    public dialog: MatDialog,
    private injector: Injector,
    public globalComponent: GlobalComponent
  ) {
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.commonService = this.injector.get<CommonService>(CommonService);
    this.datepipe = this.injector.get<DatePipe>(DatePipe);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
    this.store = this.injector.get<Store>(Store);
  }

  ngOnInit(): void {
    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        setTimeout(() => {
          this.accordion.openAll();
          this.isExpandAll = false;
        }, 1000);

        this.showInvoiceSettingsForm = false;
        this.showClientEdit = false;
        this.showNoteForm = false;
        if (params.keys.length > 0) {
          this.recurringInvoiceId = Buffer.from(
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
          this.editRecurringInvoice();
        } else {
          this.recurringInvoiceId = Guid.EMPTY as unknown as Guid;
          this.headerText = 'Add New Recurring Invoice';
        }
      }
    );
  }

  editRecurringInvoice(): void {
    setTimeout(() => {
      this.store
        .dispatch(new GetInvoiceByUniversalId(this.recurringInvoiceId))
        .subscribe((res) => {
          this.recurringInvoiceBasicData = res.invoice.invoiceData;
          this.headerText = `${res.invoice.invoiceData.invoiceNo}`;
          this.triggerEditRecurringInvoiceBasicInfoData.next(
            res.invoice.invoiceData
          );
          this.triggerEditRecurringInvoiceScheduleData.next(
            res.invoice.invoiceData
          );
          this.triggerLoadTimeLineData.next(null);
        });
    }, 1000);
  }

  showSideListAction(val: boolean): void {
    this.isShowSideListAction = val;
    this.showInvoiceSettingsForm = false;
    this.showClientEdit = false;
  }

  toggleSideList(): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }

  getRecurringInvoiceId(data: any): void {
    this.recurringInvoiceIds = [];
    this.recurringInvoiceIds.push(data);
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

  onAddNoteClick(): void {
    this.showNoteForm = true;
  }

  onNoteCloseClick(): void {
    this.showNoteForm = false;
    this.isExpandAll = false;
    this.ngOnInit();
  }

  submitRecurringInvoiceBasicData(): void {
    const details =
      this.basicInfoDetails.recurringInvoiceDetailArray.getRawValue();
    for (let value of details) {
      const qty = value.totalQuantity;
      if (!qty) {
        value.totalQuantity = 0;
      }
    }
    this.recurringInvoiceBasicData = {
      universalId: this.recurringInvoiceId,
      clientId: this.basicInfoDetails.clientForm.controls.fullName.value,
      userId: this.globalComponent.getLoggedInUserId(),
      invoiceNo:
        this.basicInfoDetails.recurringInvoiceForm.controls.recurringInvoiceId
          .value,
      invoiceDate:
        this.datepipe
          .transform(
            this.basicInfoDetails.recurringInvoiceForm.controls.titleStartDate
              .value,
            'yyyy-MM-dd'
          )
          ?.toString() ?? '',
      dueDate:
        this.basicInfoDetails.recurringInvoiceForm.controls.paymentDue.value ===
        2
          ? this.datepipe
              .transform(
                this.basicInfoDetails.recurringInvoiceForm.controls.dueDate
                  .value,
                'yyyy-MM-dd'
              )
              ?.toString()
          : this.datepipe
              .transform(this.basicInfoDetails.dueDate, 'yyyy-MM-dd')
              ?.toString(),
      paymentDueTermsId:
        this.basicInfoDetails.recurringInvoiceForm.controls.paymentDue.value,
      totalAmount: this.basicInfoDetails.totalAmount,
      paidAmount: 0,
      externalEstimateId:
        this.basicInfoDetails.recurringInvoiceForm.controls.estimateId.value,
      status: InvoiceAction.Draft,
      recurringInvoiceDetails:
        !this.basicInfoDetails.recurringInvoiceDetailForm.invalid &&
        details.length > 0
          ? details
          : [],
      isRecurring: this.isRecurring,
      footer: this.basicInfoDetails.footerForm.controls.footer.value,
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
      recurringInvoiceTaxes: this.basicInfoDetails.appliedTaxListAmt,
    };
  }

  submitScheduleData(): void {
    this.scheduleData = {
      universalId: this.recurringInvoiceId,
      firstRecurrenceDate:
        this.datepipe.transform(
          this.recurringInvoiceScheduleDetails?.scheduleForm.controls.startDate
            .value,
          'yyyy-MM-dd'
        ) ?? null,
      endRecurrenceDate:
        this.recurringInvoiceScheduleDetails?.scheduleForm.controls.scheduleType
          .value === ScheduleType.On
          ? this.datepipe.transform(
              this.recurringInvoiceScheduleDetails?.scheduleForm.controls
                .endDate.value,
              'yyyy-MM-dd'
            )
          : null,
      maxNumOfOccurrences:
        this.recurringInvoiceScheduleDetails?.scheduleForm.controls.scheduleType
          .value === ScheduleType.After
          ? +this.recurringInvoiceScheduleDetails?.scheduleForm.controls
              .maxNumOfOccurrences.value
          : 0,
      separationCount:
        this.recurringInvoiceScheduleDetails?.scheduleForm.controls
          .recurringType.value === RecurringType.Custom
          ? +this.recurringInvoiceScheduleDetails?.scheduleForm.controls
              .separationCount.value
          : 0,
      recurringTypeId:
        +this.recurringInvoiceScheduleDetails?.scheduleForm.controls
          .recurringType.value,
      dayOfWeek: this.getDayOfWeek(),
      dayOfMonth: this.getDayOfMonth(),
      monthOfYear: this.getMonthOfYear(),
      recurringEndTypeId:
        this.recurringInvoiceScheduleDetails?.scheduleForm.controls.scheduleType
          .value,
      subRecurringTypeId:
        this.recurringInvoiceScheduleDetails?.scheduleForm.controls
          .recurringType.value === RecurringType.Custom
          ? this.recurringInvoiceScheduleDetails?.scheduleForm.controls
              .scheduleSubPeriod.value
          : null,
    };
  }

  getDayOfWeek() {
    return this.recurringInvoiceScheduleDetails?.scheduleForm.controls
      .recurringType.value === RecurringType.Weekly ||
      (this.recurringInvoiceScheduleDetails?.scheduleForm.controls.recurringType
        .value === RecurringType.Custom &&
        this.recurringInvoiceScheduleDetails?.scheduleForm.controls
          .scheduleSubPeriod.value === ScheduleSubPeriod.Week)
      ? +this.recurringInvoiceScheduleDetails?.scheduleForm.controls.dayOfWeek
          .value
      : null;
  }

  getDayOfMonth() {
    return this.recurringInvoiceScheduleDetails?.scheduleForm.controls
      .recurringType.value === RecurringType.Monthly ||
      this.recurringInvoiceScheduleDetails?.scheduleForm.controls.recurringType
        .value === RecurringType.Yearly ||
      (this.recurringInvoiceScheduleDetails?.scheduleForm.controls.recurringType
        .value === RecurringType.Custom &&
        (this.recurringInvoiceScheduleDetails?.scheduleForm.controls
          .scheduleSubPeriod.value === ScheduleSubPeriod.Month ||
          this.recurringInvoiceScheduleDetails?.scheduleForm.controls
            .scheduleSubPeriod.value === ScheduleSubPeriod.Year))
      ? +this.recurringInvoiceScheduleDetails?.scheduleForm.controls.dayOfMonth
          .value
      : null;
  }

  getMonthOfYear() {
    return this.recurringInvoiceScheduleDetails?.scheduleForm.controls
      .recurringType.value === RecurringType.Yearly ||
      (this.recurringInvoiceScheduleDetails?.scheduleForm.controls.recurringType
        .value === RecurringType.Custom &&
        this.recurringInvoiceScheduleDetails?.scheduleForm.controls
          .scheduleSubPeriod.value === ScheduleSubPeriod.Year)
      ? +this.recurringInvoiceScheduleDetails?.scheduleForm.controls.monthOfYear
          .value
      : null;
  }

  dataSubmit(): boolean {
    this.spinner.show();

    try {
      this.submitRecurringInvoiceBasicData();
      this.submitScheduleData();
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onSave(isExit: boolean): void {
    if (
      this.basicInfoDetails.clientForm.invalid ||
      this.basicInfoDetails.recurringInvoiceForm.invalid ||
      this.basicInfoDetails.discountForm.invalid ||
      this.basicInfoDetails.costForm.invalid ||
      this.basicInfoDetails.footerForm.invalid ||
      this.basicInfoDetails.recurringInvoiceDetailForm.invalid
    ) {
      this.commonService.addValidation(this.basicInfoDetails.clientForm);
      this.commonService.addValidation(
        this.basicInfoDetails.recurringInvoiceForm
      );
      this.commonService.addValidation(this.basicInfoDetails.discountForm);
      this.commonService.addValidation(this.basicInfoDetails.costForm);
      this.commonService.addValidation(this.basicInfoDetails.footerForm);
      this.commonService.addValidation(
        this.basicInfoDetails.recurringInvoiceDetailForm
      );
      this.triggerIsFormInvalid.next(true);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (
        this.dataSubmit() &&
        (this.basicInfoDetails?.clientForm.dirty ||
          this.basicInfoDetails?.recurringInvoiceForm.dirty ||
          this.basicInfoDetails?.discountForm.dirty ||
          this.basicInfoDetails?.costForm.dirty ||
          this.basicInfoDetails?.footerForm.dirty ||
          this.basicInfoDetails?.recurringInvoiceDetailArray.dirty)
      ) {
        this.onRecurringInvoiceSave(isExit);
      }

      if (this.recurringInvoiceScheduleDetails?.scheduleForm.dirty) {
        this.onRecurringInvoiceSchedule(isExit);
      }
    }
  }

  onRecurringInvoiceSave(isExit): void {
    this.store
      .dispatch(new SaveRecurringInvoice(this.recurringInvoiceBasicData))
      .pipe()
      .subscribe(
        (res) => {
          if (res?.recurringInvoice.isSuccess) {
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

  saveBusinessInvoiceSettings(res, isExit): void {
    let columnData: any[] = [];
    if (this.recurringInvoiceId === this.defaultGuidValue) {
      columnData = this.store.selectSnapshot(
        SettingsState.getBusinessFeesSetting
      );
      columnData.forEach((element) => {
        element.id = 0;
      });
    } else {
      const recurringInvoiceData = this.store.selectSnapshot(
        InvoiceState.getInvoiceData
      );

      columnData = recurringInvoiceData.settings!;
    }
    if (columnData) {
      this.saveBusinessFeesSettingByModuleId(columnData, res, isExit);
    }
  }

  saveBusinessFeesSettingByModuleId(columnData, res, isExit) {
    const dynamicColumnDetailModel: DynamicColumnDetailModel = {
      moduleId: this.moduleId,
      entityId: res.recurringInvoice.recurringInvoiceId,
      settings: columnData,
    };
    this.store
      .dispatch(new SaveBusinessFeesSettingByModuleId(dynamicColumnDetailModel))
      .subscribe(
        (res) => {
          if (res?.recurringInvoice.isSuccess) {
            this.onSuccesResponse(isExit);
            this.recurringInvoiceId = res.recurringInvoice.recurringInvoiceId;
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.commonService.onFailure(err.message);
        }
      );
  }

  onRecurringInvoiceSchedule(isExit): void {
    this.store
      .dispatch(new SaveRecurringInvoiceScheduleSetting(this.scheduleData))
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
      this.commonService.onEditRouting(this.moduleId, this.recurringInvoiceId);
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
      this.recurringInvoiceId,
      isExit,
      Modules.RecurringInvoice,
      RoutingPath.addRecurringInvoice
    );
  }

  onCancel(isCancelClick: boolean): void {
    this.recurringInvoiceId =
      this.store.selectSnapshot(RecurringInvoiceState.getRecurringInvoiceId) ??
      this.defaultGuidValue;
    if (
      isCancelClick &&
      this.recurringInvoiceId !== (Guid.EMPTY as unknown as Guid)
    ) {
      this.editRecurringInvoice();
    } else {
      this.recurringInvoiceId = Guid.EMPTY as unknown as Guid;
      this.ngOnInit();
      this.store.dispatch(SetDefaultInvoiceId);
      this.basicInfoDetails.ngOnInit();
    }
  }

  onBackLinkClick(): void {
    this.showInvoiceSettingsForm = false;
    this.showClientEdit = false;
    this.showNoteForm = false;
    this.ngOnInit();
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

  updateRecurringInvoiceStatus(actionType: ActionType): void {
    let ids: Guid[] = [];
    ids.push(this.recurringInvoiceId);

    this.store
      .dispatch(
        new UpdateRecurringInvoiceStatus(
          ids,
          actionType === ActionType.Play
            ? RecurringInvoiceAction.Active
            : RecurringInvoiceAction.Inactive
        )
      )
      .pipe(
        tap((res) => {
          if (res.recurringInvoice.isRecurringInvoiceUpdated) {
            this.notifier.success(
              NotificationHeader.success,
              actionType === ActionType.Play
                ? NotificationTextMessage.scheduleResumedSuccessfully
                : NotificationTextMessage.scheduleEndedSuccessfully
            );
          } else {
            this.notifier.error(
              NotificationHeader.error,
              NotificationTextMessage.errorMessage
            );
          }
        })
      )
      .subscribe();
  }
}
