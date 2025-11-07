import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';
import {
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import { BusinessModel, GlobalComponent } from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  GetSettingsData,
  SavePreferences,
  SettingsState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-preferences-settings',
  templateUrl: './preferences-settings.component.html',
  styleUrls: ['./preferences-settings.component.scss'],
})
export class PreferencesSettingsComponent implements OnInit {
  preferenceForm: FormGroup;
  settingId: number;

  @Input()
  triggerLoadBusinessData: Observable<any>;

  userId = this.globalComponent.getLoggedInUserId();
  prefSubscription: Subscription;
  timeHours = [
    {
      id: '',
      value: '',
    },
  ];
  settingData: BusinessModel;
  businessId: number;
  defaultCapacityList: any = [];
  constructor(
    private formBuilder: UntypedFormBuilder,
    private globalComponent: GlobalComponent,
    private store: Store,
    private spinner: NgxSpinnerService,
    private commonService: CommonService,
    private notifier: NotificationService
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.createHours();
    this.getSettingData();
  }

  setdefaultCapacityValue(): void {
    for (let i = 0.5; i <= 60; i += 0.5) {
      this.defaultCapacityList.push(i);
    }
  }

  getSettingData(): void {
    this.spinner.show();
    this.store.dispatch(new GetSettingsData()).subscribe((x) => {
      let data = this.store.selectSnapshot(SettingsState.getSettingData);
      this.editPreferenceSettings(data);
    });
  }

  dataSubmit(): boolean {
    this.spinner.show();
    try {
      this.settingData = {
        id: this.businessId,
        weekStartOn: this.preferenceForm.controls.startWeek.value,
        defaultCapacity: this.preferenceForm.controls.capacity.value,
        minimumChargeableTime:
          this.preferenceForm.controls.minimumChargeableTime.value,
        isAdminFieldVisible:
          this.preferenceForm.controls.isAdminFieldVisible.value === '1',
        timesheetDueOn: this.preferenceForm.controls.timesheetDueOn.value,
        timeFormatHour: this.preferenceForm.controls.timeFormat.value,
        timeModel: +this.preferenceForm.controls.timeMode.value,
        timesheetDueTime: this.preferenceForm.controls.timesheetDueTime.value,
        timesheetReminderDays:
          this.preferenceForm.controls.timesheetReminderDays.value,
        timesheetReminderTime:
          this.preferenceForm.controls.timesheetReminderTime.value,
        timesheetReminderAfterDueDays:
          this.preferenceForm.controls.timesheetReminderAfterDueDays.value,
        afterTimesheetDueTime:
          this.preferenceForm.controls.afterTimesheetDueTime.value,
        isSendTimesheetReminderAfterDueDate:
          this.preferenceForm.controls.isSendTimesheetReminderAfterDueDate
            .value ?? false,
        isSendTimesheetReminder:
          this.preferenceForm.controls.isSendTimesheetReminder.value ?? false,
        sendTimesheetApprovalReminderType:
          this.preferenceForm.controls.sendTimesheetApprovalReminderType.value,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onSave(isExit: boolean): void {
    if (this.dataSubmit()) {
      this.store
        .dispatch(new SavePreferences(this.settingData))
        .subscribe((res: any) => {
          if (res.setting.isPreferenceSaved) {
            if (isExit) {
              this.commonService.onListRouting(Modules.Setting);
            }
            this.getSettingData();
            this.commonService.onSuccess(
              NotificationTextMessage.successMessage
            );
          } else {
            this.notifier.error(
              NotificationHeader.error,
              NotificationTextMessage.errorMessage
            );
          }
        });
    }
  }

  onCancel(): void {
    this.getSettingData();
  }

  setForm(): void {
    this.preferenceForm = this.formBuilder.group({
      startWeek: new FormControl('0'),
      capacity: new FormControl(0.5),
      minimumChargeableTime: new FormControl('00:00'),
      isAdminFieldVisible: new FormControl('0'),
      timeMode: new FormControl('1'),
      timesheetDueOn: new FormControl('5'),
      timeFormat: new FormControl('24'),
      timesheetDueTime: new FormControl('17:00'),
      timesheetReminderDays: new FormControl('1'),
      timesheetReminderTime: new FormControl('01:00'),
      timesheetReminderAfterDueDays: new FormControl('1'),
      afterTimesheetDueTime: new FormControl('01:00'),
      isSendTimesheetReminderAfterDueDate: new FormControl(false),
      isSendTimesheetReminder: new FormControl(false),
      sendTimesheetApprovalReminderType: new FormControl('0'),
    });
    this.setdefaultCapacityValue();
  }

  editPreferenceSettings(data: any): void {
    this.businessId = data.id;
    this.preferenceForm.patchValue({
      startWeek: data.weekStartOn === null ? '0' : data.weekStartOn.toString(),
      capacity: data.defaultCapacity === null ? '00:00' : data.defaultCapacity,
      minimumChargeableTime:
        data.minimumChargeableTime === null
          ? '00:00'
          : data.minimumChargeableTime,
      isAdminFieldVisible: data.isAdminFieldVisible === false ? '0' : '1',
      timeMode: data.timeModel === null ? '1' : data.timeModel.toString(),
      timesheetDueOn:
        data.timesheetDueOn === null ? '5' : data.timesheetDueOn.toString(),
      timesheetDueTime:
        data.timesheetDueTime === null ? '17:00' : data.timesheetDueTime,
      timesheetReminderDays:
        data.timesheetReminderDays === null
          ? '1'
          : data.timesheetReminderDays.toString(),
      timesheetReminderTime:
        data.timesheetReminderTime === null
          ? '01:00'
          : data.timesheetReminderTime,
      timesheetReminderAfterDueDays:
        data.timesheetReminderAfterDueDays === null
          ? '1'
          : data.timesheetReminderAfterDueDays.toString(),
      afterTimesheetDueTime:
        data.afterTimesheetDueTime === null
          ? '01:00'
          : data.afterTimesheetDueTime,
      isSendTimesheetReminderAfterDueDate:
        data.isSendTimesheetReminderAfterDueDate,
      isSendTimesheetReminder: data.isSendTimesheetReminder,
      sendTimesheetApprovalReminderType:
        data.sendTimesheetApprovalReminderType === null
          ? '0'
          : data.sendTimesheetApprovalReminderType.toString(),
    });
  }

  createHours(): void {
    this.timeHours = [];
    for (let index = 1; index <= 24; index++) {
      if (index < 10) {
        this.timeHours.push({
          id: '0' + index + ':' + '00',
          value: '0' + index + ':' + '00',
        });
      } else {
        this.timeHours.push({
          id: index + ':' + '00',
          value: index + ':' + '00',
        });
      }
    }
  }

  get getFormControls() {
    return this.preferenceForm.controls;
  }

  ngOnDestroy(): void {
    this.prefSubscription?.unsubscribe();
  }
}
