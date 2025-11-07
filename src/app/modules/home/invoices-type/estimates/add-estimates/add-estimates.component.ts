import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import { ActivatedRoute } from '@angular/router';
import {
  DiscountType,
  FeeStatus,
  ModuleName,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
  RoutingPath,
} from '@app/core/enums';
import {
  DynamicColumnDetailModel,
  EstimateHistoryModel,
  Estimates,
} from '@app/core/models';
import {
  CommonService,
  NotificationService,
  SettingService,
} from '@app/core/services';
import { AddClosePopupComponent } from '@app/core/shared/components';
import {
  EstimatesState,
  GetEstimateById,
  GetEstimateRecentHistory,
  SaveBusinessFeesSettingByModuleId,
  SaveEstimateBasicInfo,
  SetDefaultEstimateId,
  SetEstimateId,
  SettingsState,
  UpdateEstimateStatus,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AddEstimateBasicInfoComponent } from './add-estimate-basic-info/add-estimate-basic-info.component';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-add-estimates',
  templateUrl: './add-estimates.component.html',
  styleUrls: ['./add-estimates.component.scss'],
})
export class AddEstimatesComponent implements OnInit, OnDestroy {
  moduleName = ModuleName.Estimate;
  moduleId = Modules.Estimate;

  isShowSideListAction = false;
  isViewMode = false;
  showEstimateSettingsForm = false;

  isExit = false;
  showClientEdit = false;
  feeStatus = FeeStatus;
  buttonId?: number = 0;
  estimateIds: Array<Guid>;
  estimateHistoryData: EstimateHistoryModel;
  showSendForm = false;
  showNoteForm = false;

  feeStatusList: any[] = [
    {
      id: FeeStatus.Accepted,
      name: 'Accepted',
      icon: 'thumb_up',
      isDisplay: true,
    },
    {
      id: FeeStatus.Declined,
      name: 'Declined',
      icon: 'thumb_down',
      isDisplay: true,
    },
    {
      id: FeeStatus.Draft,
      name: 'Draft',
      icon: 'edit_note',
      isDisplay: true,
    },
    {
      id: FeeStatus.Revert,
      name: 'Revert',
      icon: 'restore',
      isDisplay: false,
    },
  ];

  triggerEditClientData: BehaviorSubject<any> = new BehaviorSubject<any>({});
  triggerSaveClient: Subject<any> = new Subject<any>();
  triggerCancelClient: Subject<any> = new Subject<any>();

  triggerEditEstimateSettingData: BehaviorSubject<any> =
    new BehaviorSubject<any>(null);
  triggerSaveEstimateSetting: Subject<any> = new Subject<any>();
  triggerCancelEstimateSetting: Subject<any> = new Subject<any>();
  //----------------

  @Output()
  readonly reloadSideList = new EventEmitter<any>();

  triggerLoadTimeLineData: BehaviorSubject<any> = new BehaviorSubject<any>('');
  subscriptionRouting: Subscription;
  defaultGuidValue = Guid.EMPTY as unknown as Guid;

  estimateId = this.defaultGuidValue;
  selectedPanel = 0;
  isExpandAll = false;
  istoggleSideList = true;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  triggerSettingData: Subject<any> = new Subject<any>();

  @ViewChild(AddEstimateBasicInfoComponent, { static: false })
  basicInfoDetails;

  estimateBasicData: Estimates;
  triggerEditEstimateBasicInfoData: Subject<any> = new Subject<any>();

  headerText = '';
  triggerIsFormInvalid: BehaviorSubject<any> = new BehaviorSubject<any>(false);
  constructor(
    private _Activatedroute: ActivatedRoute,
    private store: Store,
    private datepipe: DatePipe,
    private settingService: SettingService,
    public dialog: MatDialog,
    private notify: NotificationService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        setTimeout(() => {
          this.accordion.openAll();
          this.isExpandAll = false;
        }, 500);
        this.showEstimateSettingsForm = false;
        this.showClientEdit = false;
        if (params.keys.length > 0) {
          this.estimateId =
            (Buffer.from(
              params.get('id')!,
              'base64'
            ).toString() as unknown as Guid) ?? this.defaultGuidValue;
          if (params.keys.length > 1) {
            this.isViewMode =
              Buffer.from(params.get('view')!, 'base64').toString() === 'true'
                ? true
                : false;
          }
          this.setEstimateId();
          this.editEstimate();
        } else {
          this.headerText = 'Add New Estimate';
          this.estimateId = Guid.EMPTY as unknown as Guid;
        }
      }
    );
  }

  ngOnDestroy(): void {
    this.subscriptionRouting.unsubscribe();
  }

  reloadPage(isLoad: boolean): void {
    if (isLoad) this.ngOnInit();
  }

  editEstimate(): void {
    setTimeout(() => {
      this.getEstimateRecentHistory();

      this.store
        .dispatch(new GetEstimateById(this.estimateId))
        .subscribe((res) => {
          this.headerText = `${res.estimates.estimateData.estimateNo}`;
          this.triggerEditEstimateBasicInfoData.next(
            res.estimates.estimateData
          );
          this.triggerLoadTimeLineData.next(null);
        });
    }, 1000);
  }

  onSendEmailCloseClick(): void {
    this.showSendForm = false;
    this.isExpandAll = false;
    this.ngOnInit();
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

  setEstimateId(): void {
    this.store
      .dispatch(new SetEstimateId(this.estimateId ?? this.defaultGuidValue))
      .subscribe();
  }

  showSideListAction(val: boolean): void {
    this.isShowSideListAction = val;
    this.showEstimateSettingsForm = false;
    this.showClientEdit = false;
  }

  triggerReloadSideList(): void {
    this.reloadSideList.emit();
  }

  getEstimateRecentHistory(): void {
    this.store
      .dispatch(new GetEstimateRecentHistory(this.estimateId))
      .pipe(
        tap((res) => {
          this.estimateHistoryData = res.estimates.estimateHistoryModel;
          this.buttonId = this.estimateHistoryData.status;
          if (
            this.buttonId == FeeStatus.Accepted ||
            this.buttonId == FeeStatus.Declined
          ) {
            this.feeStatusList.forEach((element) => {
              if (element.id == FeeStatus.Draft) {
                element.isDisplay = false;
              }
              if (element.id == FeeStatus.Revert) {
                element.isDisplay = true;
              }
            });
          } else {
            this.feeStatusList.forEach((element) => {
              if (element.id == FeeStatus.Draft) {
                element.isDisplay = true;
              }
              if (element.id == FeeStatus.Revert) {
                element.isDisplay = false;
              }
            });
          }
        })
      )
      .subscribe();
  }

  onSendClick(): void {
    this.showSendForm = true;
  }

  editEstimateSettings(): void {
    this.showEstimateSettingsForm = true;
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }

  // code 2.0 start

  onAddNoteClick(): void {
    this.showNoteForm = true;
  }

  toggleSideList(val: boolean): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  updateEstimateStatus(estimateAction): void {
    this.estimateIds = [];

    if (this.estimateId) {
      this.estimateIds.push(this.estimateId);
    }

    this.store
      .dispatch(new UpdateEstimateStatus(this.estimateIds, estimateAction))
      .subscribe((res) => {
        if (res.estimates.statusChanged) {
          this.notify.success(
            NotificationHeader.success,
            NotificationTextMessage.successMessage
          );
          this.getEstimateRecentHistory();
        } else {
          this.notify.error(
            NotificationHeader.error,
            NotificationTextMessage.errorMessage
          );
        }
      });
  }

  onButtonClick(id: any): void {
    this.buttonId = id;
    if (this.buttonId == this.feeStatus.Revert) {
      this.buttonId = 0;
    }
    this.updateEstimateStatus(this.buttonId);
  }

  onCancelClient() {
    this.triggerCancelClient.next();
  }

  onSaveClient(): void {
    this.triggerSaveClient.next(this.isExit);
  }

  onBackLinkClick(): void {
    this.showEstimateSettingsForm = false;
    this.showClientEdit = false;
    this.ngOnInit();
  }

  editEstimateSetting(): void {
    this.showEstimateSettingsForm = true;
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }

  onCancel(isCancelClick: boolean): void {
    this.estimateId =
      this.store.selectSnapshot(EstimatesState.getEstimateId) ??
      this.defaultGuidValue;
    if (isCancelClick && this.estimateId !== (Guid.EMPTY as unknown as Guid)) {
      this.editEstimate();
    } else {
      this.estimateId = Guid.EMPTY as unknown as Guid;
      this.ngOnInit();
      this.store.dispatch(SetDefaultEstimateId);
      this.basicInfoDetails.ngOnInit();
    }
  }

  setHighlightData(isExit: boolean): void {
    this.commonService.setHighlightData(
      this.estimateId,
      isExit,
      Modules.Estimate,
      RoutingPath.addEstimate
    );
  }

  onSuccesResponse(isExit): void {
    if (!isExit) {
      this.setHighlightData(isExit);
      this.onCancel(true);
      this.commonService.onEditRouting(this.moduleId, this.estimateId);
      this.reloadSideList.emit();
    } else {
      this.setHighlightData(isExit);
      this.onCancel(false);
      this.commonService.onListRouting(this.moduleId);
    }
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
  }

  dataSubmit(): boolean {
    try {
      const details = this.basicInfoDetails.estimateDetailArray.getRawValue();
      for (let value of details) {
        const qty = value.totalQuantity;
        if (!qty) {
          value.totalQuantity = 0;
        }
      }
      this.estimateBasicData = {
        universalId: this.estimateId,
        estimateNo:
          this.basicInfoDetails.estimateForm.controls.estimateId.value,
        createdOn: this.datepipe
          .transform(
            this.basicInfoDetails.estimateForm.controls.estimateDate.value,
            'yyyy-MM-dd'
          )
          ?.toString(),
        expiresDate: this.datepipe
          .transform(
            this.basicInfoDetails.estimateForm.controls.expiresOn.value,
            'yyyy-MM-dd'
          )
          ?.toString(),
        status: 0,
        logo: '',
        ref: this.basicInfoDetails.estimateForm.controls.ref.value,
        clientId: this.basicInfoDetails.clientForm.controls.fullName.value,
        poid: this.basicInfoDetails.estimateForm.controls.poId.value,
        footer: this.basicInfoDetails.footerForm.controls.footer.value,
        estimateDetails:
          !this.basicInfoDetails.estimateDetailForm.invalid &&
          details.length > 0
            ? details
            : [],
        discountName:
          this.basicInfoDetails.discountForm.controls.discountName.value,
        totalAmount: this.basicInfoDetails.totalAmount,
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
        estimateTaxes: this.basicInfoDetails.appliedTaxListAmt,
      };
    } catch (error) {
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onSave(isExit: boolean): void {
    this.isExit = isExit;
    if (
      this.basicInfoDetails.estimateForm.invalid ||
      this.basicInfoDetails.clientForm.invalid ||
      this.basicInfoDetails.discountForm.invalid ||
      this.basicInfoDetails.costForm.invalid ||
      this.basicInfoDetails.footerForm.invalid ||
      this.basicInfoDetails.estimateDetailForm.invalid
    ) {
      this.commonService.addValidation(this.basicInfoDetails.clientForm);
      this.commonService.addValidation(this.basicInfoDetails.estimateForm);
      this.commonService.addValidation(this.basicInfoDetails.discountForm);
      this.commonService.addValidation(this.basicInfoDetails.costForm);
      this.commonService.addValidation(this.basicInfoDetails.footerForm);
      this.commonService.addValidation(
        this.basicInfoDetails.estimateDetailForm
      );
      this.triggerIsFormInvalid.next(true);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (
        this.dataSubmit() &&
        (this.basicInfoDetails?.clientForm.dirty ||
          this.basicInfoDetails?.estimateForm.dirty ||
          this.basicInfoDetails?.discountForm.dirty ||
          this.basicInfoDetails?.costForm.dirty ||
          this.basicInfoDetails?.footerForm.dirty ||
          this.basicInfoDetails?.estimateDetailArray.dirty)
      ) {
        this.onEstimateSave(isExit);
      }
    }
  }

  onEstimateSave(isExit): void {
    this.store
      .dispatch(new SaveEstimateBasicInfo(this.estimateBasicData))
      .subscribe((res) => {
        if (res?.estimates.isSuccess) {
          this.saveBusinessEstimateSettings(res, isExit);
        } else {
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      });
  }

  saveBusinessEstimateSettings(res, isExit): void {
    let columnData: any[] = [];
    if (this.estimateId === this.defaultGuidValue) {
      columnData = this.store.selectSnapshot(
        SettingsState.getBusinessFeesSetting
      );
      columnData.forEach((element) => {
        element.id = 0;
      });
    } else {
      const estimateData = this.store.selectSnapshot(
        EstimatesState.getEstimateData
      );

      columnData = estimateData.settings!;
    }
    if (columnData) {
      this.saveBusinessFeesSettingByModuleId(columnData, res, isExit);
    }
  }

  saveBusinessFeesSettingByModuleId(columnData, res, isExit) {
    const dynamicColumnDetailModel: DynamicColumnDetailModel = {
      moduleId: this.moduleId,
      entityId: res.estimates.estimateId,
      settings: columnData,
    };
    this.store
      .dispatch(new SaveBusinessFeesSettingByModuleId(dynamicColumnDetailModel))
      .subscribe(
        (res) => {
          if (res?.estimates.isSuccess) {
            this.onSuccesResponse(isExit);
            this.estimateId = res.estimates.estimateId;
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.commonService.onFailure(err.message);
        }
      );
  }

  onNoteCloseClick(): void {
    this.showNoteForm = false;
    this.isExpandAll = false;
    this.ngOnInit();
  }

  onSaveEstimateSetting(): void {
    this.triggerSaveEstimateSetting.next(this.isExit);
  }

  onCancelEstimateSetting(): void {
    this.triggerCancelEstimateSetting.next();
  }

  // code 2.0 end
}
