import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  CalendarType,
  ConfirmationType,
  FeeType,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  TimeModuleSelectedTab,
  TimeSheetButtonText,
  TimelogAction,
  TimelogActionStatus,
} from '@app/core/enums';
import {
  CalendarDetailParameters,
  DeleteTimelogByWeekModel,
  GlobalComponent,
  TimelogCalendarDetailsModel,
} from '@app/core/models';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import { GetCalendar, GetTimesheetCalendarDetail } from '@app/core/store';
import { Store } from '@ngxs/store';
import {
  EventRenderedArgs,
  EventSettingsModel,
  PopupOpenEventArgs,
  View,
} from '@syncfusion/ej2-angular-schedule';
import { Guid } from 'guid-typescript';
import * as moment from 'moment';
import { NgxSpinnerService } from 'ngx-spinner';
import { TimeExpenseConfirmationComponent } from '../../common/time-expense-confirmation/time-expense-confirmation.component';
import { AddTimelogComponent } from '../add-timelog/add-timelog.component';
import { TimeModule } from '../time.module';
@Component({
  selector: 'app-time-calendar',
  templateUrl: './time-calendar.component.html',
  styleUrls: ['./time-calendar.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class TimeCalendarComponent implements OnInit {
  selectedUser = this.globalComponent.getLoggedInUserId();
  calendarDetailParameters: CalendarDetailParameters;
  userId: Guid = Guid.EMPTY as unknown as Guid;
  calendarViewType: number = CalendarType.Daily;
  search = '';
  calendarActionType = '';
  @Input() triggerUserId: any;
  @Input() triggerSearchValue: any;
  timesheetCalendarDetail: TimelogCalendarDetailsModel[];
  feeType = FeeType;
  notificationTextMessage = NotificationTextMessage;
  timelogActionStatus = TimelogActionStatus;
  deleteTimeSheetData: DeleteTimelogByWeekModel;
  displayDrawerDate: string = '';
  timelogStatus: number;
  buttonText: string = TimeSheetButtonText.submitForApproval;
  defaultGuid = Guid.EMPTY as unknown as Guid;
  timelogData: TimeModule[];
  expandSelectedDate: Date;
  showButton = false;
  isAddPopupOpen = true;
  public selectedDate: Date = new Date();

  public showWeekend: boolean = true;
  public currentView: View = 'Day';

  public eventSettings: EventSettingsModel = {
    dataSource: [],
  };

  constructor(
    private dialog: MatDialog,
    private datepipe: DatePipe,
    private globalComponent: GlobalComponent,
    public store: Store,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.triggerUserId.subscribe((res) => {
      this.userId = res;
      this.getCalendar();
    });
    this.triggerSearchValue.subscribe((res) => {
      this.search = res;
      this.getCalendar();
    });
    this.getCalendar();
  }

  onDeleteClick(event): void {
    this.deleteTimeSheetData = {
      startDate: this.datepipe
        .transform(event.startTime, 'yyyy-MM-dd')
        ?.toString(),
      endDate: this.datepipe.transform(event.endTime, 'yyyy-MM-dd')?.toString(),
      jobId: event.jobId,
      taskId: event.taskId,
      subTaskId: event.subTaskId,
      userId: event.userId,
    };

    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          moduleId: Modules.Time,
          moduleName: ModuleName.Time,
          type: ConfirmationType.Delete,
          headerText: NotificationHeader.deleteConfirmation,
          detailText: NotificationDetails.timelogDeleteDetailText,
          totalNumberOfRecordSelected: 1,
          id: event.universalId,
          listOfData: this.deleteTimeSheetData,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          let data = {
            event: {
              StartTime: event.startTime,
            },
          };

          this.timesheetDetail(data);
        }
      });
  }

  dataSubmit(): void {
    this.timelogData = [];

    if (this.selectedUser === this.defaultGuid) {
      this.timesheetCalendarDetail.forEach((element, index) => {
        if (index < this.timesheetCalendarDetail.length - 1) {
          if (+element.status === TimelogActionStatus.CanEditOrDelete) {
            this.timelogData.push({
              startDate: this.datepipe
                .transform(this.expandSelectedDate, 'yyyy-MM-dd')
                ?.toString(),
              endDate: this.datepipe
                .transform(this.expandSelectedDate, 'yyyy-MM-dd')
                ?.toString(),
              userId: this.userId,
            });
          }
        }
      });
    } else {
      this.timelogData.push({
        startDate: this.datepipe
          .transform(this.expandSelectedDate, 'yyyy-MM-dd')
          ?.toString(),
        endDate: this.datepipe
          .transform(this.expandSelectedDate, 'yyyy-MM-dd')
          ?.toString(),
        userId: this.selectedUser,
      });
    }
  }

  onSubmitClick(): void {
    this.dataSubmit();
    this.dialog
      .open(TimeExpenseConfirmationComponent, {
        data: {
          moduleId: Modules.Time,
          listOfData: this.timelogData,
          type: TimeModuleSelectedTab.unsubmitted,
          moduleName: ModuleName.Time,
          headerText:
            this.timelogStatus === TimelogAction.Unsubmitted
              ? NotificationHeader.submitTimesheet
              : NotificationHeader.resubmitForApproval,
          detailText:
            this.timelogStatus === TimelogAction.Unsubmitted
              ? NotificationDetails.submitTimesheetDetailText
              : NotificationDetails.resubmitApproveDetailText,
          totalNumberOfRecordSelected: this.getTotalSubmittedRecords(),
          isResubmitted:
            this.timelogStatus === TimelogAction.Unsubmitted ? false : true, // this is for API logic
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          let data = {
            event: {
              StartTime: this.expandSelectedDate,
            },
          };

          this.timesheetDetail(data);
        }
      });
  }

  getTotalSubmittedRecords(): any {
    const submittedRecords = this.timesheetCalendarDetail.filter(
      (x) => +x.status === TimelogActionStatus.CanEditOrDelete
    );

    return submittedRecords.length ?? 0;
  }

  setButtonText(): void {
    if (this.timelogStatus === TimelogAction.Unsubmitted) {
      this.buttonText = TimeSheetButtonText.submitForApproval;
    } else {
      this.buttonText = TimeSheetButtonText.reSubmitForApproval;
    }
  }

  timesheetDetail(e): void {
    if (e?.name === 'moreEventsClick') {
      this.expandSelectedDate = e.startTime;
      this.isAddPopupOpen = false;
    } else {
      this.isAddPopupOpen = true;
      this.expandSelectedDate = e.event.StartTime;
    }

    this.displayDrawerDate = this.datepipe
      .transform(this.expandSelectedDate, 'dd-MM-yyyy')
      ?.toString()!;
    this.store
      .dispatch(
        new GetTimesheetCalendarDetail(
          this.userId,
          this.datepipe.transform(this.expandSelectedDate, 'yyyy-MM-dd')!
        )
      )
      .subscribe((res) => {
        if (res.time.timesheetCalendarDetail) {
          this.isAddPopupOpen = true;
          this.timesheetCalendarDetail = res.time.timesheetCalendarDetail.data;
          this.timelogStatus = res.time.timesheetCalendarDetail.status;
          this.setButtonText();
          if (this.timesheetCalendarDetail !== undefined) {
            this.showButton = this.timesheetCalendarDetail.length > 1;
            const filteredArray = this.timesheetCalendarDetail.filter(
              (x) => +x.status === TimelogActionStatus.CanEditOrDelete
            );
            this.showButton = filteredArray.length > 0;
          }
        } else {
          this.timesheetCalendarDetail = [];
        }
      });
  }

  editTimeLog(e: any): void {
    if (e.requestType !== 'cellSelect') {
      if (e.data.Status === TimelogActionStatus.CanEditOrDelete) {
        this.dialog
          .open(AddTimelogComponent, {
            data: {
              moduleId: Modules.Time,
              universalId: e.data.UniversalId,
              jobId: e.data.Id,
              clientId: e.data.ClientId,
              taskId: e.data.TaskId,
              subTaskId: e.data.SubTaskId,
              userId: this.selectedUser,
              showTimer: false,
              isAddMode: false,
              date: moment(e.data.startTime).toDate(),
              startDate: e.data.startTime,
              endDate: e.data.endTime,
              isCalendarView: true,
              isDayView: true,
            },
          })
          .afterClosed()
          .subscribe((result) => {
            if (result) {
              this.getCalendar();
            }
          });
      }
    }
  }

  currentViewChange(e: any) {
    if (e === 'Month') {
      this.calendarViewType = CalendarType.Monthly;
    }
    if (e === 'Week') {
      this.calendarViewType = CalendarType.Weekly;
    }
    if (e === 'Day') {
      this.calendarViewType = CalendarType.Daily;
    }

    setTimeout(() => {
      this.getCalendar();
    }, 500);
  }

  dateNavigate(e: any): void {
    this.calendarActionType = e.action.type;

    if (e.action.type === 'view-change') {
      if (e.action.view.name === 'month') {
        this.calendarViewType = CalendarType.Monthly;
        this.selectedDate = new Date();
      }
      if (e.action.view.name === 'week') {
        this.calendarViewType = CalendarType.Weekly;
      }
      if (e.action.view.name === 'day') {
        this.calendarViewType = CalendarType.Daily;
      }
    }

    if (e.action.type === 'select-date') {
      this.selectedDate = e.action.date;
    }
    setTimeout(() => {
      this.getCalendar();
    }, 500);
  }

  dateChange(e: any): void {
    this.selectedDate = e;
    this.getCalendar();
  }

  getCalendar(): void {
    this.spinner.show();
    this.calendarDetailParameters = {
      userId: this.userId,
      calendarType: this.calendarViewType,
      currentDate: this.datepipe.transform(this.selectedDate, 'yyyy-MM-dd')!,
      search: this.search,
    };

    this.store
      .dispatch(new GetCalendar(this.calendarDetailParameters))
      .subscribe((res) => {
        if (res.time.calendarDetails) {
          this.setCalendarData(res.time.calendarDetails);
        }
      });
  }

  setCalendarData(list): void {
    let temp: Object[] = [];

    list.forEach((element, i) => {
      temp.push({
        Id: element.jobId,
        Subject: this.getTitleFromHeading(element.heading),
        StartTime: new Date(element.startTime),
        EndTime: new Date(element.endTime),
        ClientId: element.clientId,
        TaskId: element.taskId,
        SubTaskId: element.subTaskId,
        UniversalId: element.universalId,
        Status: element.status,
      });
    });
    this.eventSettings = {
      dataSource: temp,
    };
  }

  onPopupOpen(args: PopupOpenEventArgs): void {
    args.cancel = true;
  }

  getTitleFromHeading(dataItem) {
    return (
      this.getImageBasedOnStatus(dataItem) +
      ' ' +
      dataItem.split('|')[2] +
      ' ' +
      this.getIcon(dataItem) +
      ' ' +
      dataItem.split('|')[4] +
      '-' +
      dataItem.split('|')[5] +
      (dataItem.split('|')[7] ? ' - ' + dataItem.split('|')[7] : '')
    );
  }

  getIcon(dataItem) {
    return Number(dataItem.split('|')[3]) === 1
      ? '<span> <img src="assets/images/north.svg" width="14px" /> </span>'
      : '<span> <img src="assets/images/south.svg" width="14px" /> </span>';
  }

  getImageBasedOnStatus(dataItem) {
    let image = '';
    if (Number(dataItem.split('|')[1]) === FeeType.TimeAndFee) {
      image =
        '<img src="assets/images/nonbillable.svg" width="13px" alt="Non Billable" matTooltip="Non Billable" />';
    }
    if (Number(dataItem.split('|')[1]) === FeeType.FixedPrice) {
      image =
        '<img src="assets/images/fixedfees.svg" width="13px" alt="Non Billable" matTooltip="Non Billable" />';
    }
    if (Number(dataItem.split('|')[1]) === FeeType.NonBillable) {
      image =
        '<img src="assets/images/nonbillable.svg" width="13px" alt="Non Billable" matTooltip="Non Billable" />';
    }
    return '<span>' + image + '</span>';
  }

  addTime(event): void {
    if (this.isAddPopupOpen) {
      this.dialog
        .open(AddTimelogComponent, {
          data: {
            moduleId: Modules.Time,
            userId: this.selectedUser,
            jobId: '',
            isAddMode: true,
            isCalendarView: true,
            calendarData: event,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.getCalendar();
          }
        });
    }
  }

  onEventRendered(args: EventRenderedArgs): void {
    let eventElement = args.element;
    let eventObj = args.data;
    eventElement.innerHTML = eventObj.Subject.toString();
  }
}
