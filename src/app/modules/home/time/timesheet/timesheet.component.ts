import { DatePipe } from '@angular/common';
import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import {
  ConfirmationType,
  ExportType,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  TimeMode,
  TimeModuleSelectedTab,
  TimeSheetButtonText,
  TimelogAction,
  TimelogActionStatus,
} from '@app/core/enums';
import {
  CopyTimeLogModel,
  DayTimelogParameters,
  DeleteTimelogByWeekModel,
  FilterTypes,
  GlobalComponent,
  ListModel,
  MainListParameters,
  SideListModel,
  TimeLogModel,
  TimelogParameter,
  TimesheetExportParams,
  UserModel,
} from '@app/core/models';
import {
  CommonService,
  NotificationService,
  TimeService,
} from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  CopyTimeLog,
  ExportTimesheet,
  GetAllClientList,
  GetAllUsers,
  GetSettingsData,
  GetStartWeekAndEndWeek,
  GetUserDayTimelog,
  GetUserWeekTimelogs,
  GetUsersByPermission,
  SaveWeekTimeLogByUniversalId,
  SaveWeekTimelog,
  SettingsState,
} from '@app/core/store';
import { GetAllJobs } from '@app/core/store/job';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import * as moment from 'moment';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';
import { TimeExpenseConfirmationComponent } from '../../common/time-expense-confirmation/time-expense-confirmation.component';
import { TimesheetListComponent } from '../../common/timesheet-list/timesheet-list.component';
import { AddTimelogComponent } from '../add-timelog/add-timelog.component';
import { TimeModule } from '../time.module';

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-timesheet',
  templateUrl: './timesheet.component.html',
  styleUrls: ['./timesheet.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class TimesheetComponent implements OnInit {
  timesheetForm: FormGroup;
  startDate = new FormControl({ value: new Date(), disabled: true });
  endDate = new FormControl({ value: new Date(), disabled: true });
  currentDate = new FormControl({ value: new Date(), disabled: true });
  search = '';
  selectedUser = this.globalComponent.getLoggedInUserId();
  defaultGuid = Guid.EMPTY as unknown as Guid;
  timelogStatus: number;
  allUsers?: Array<SideListModel>;
  timelog: TimeLogModel = {
    columns: [],
    data: [],
    allDates: [],
    status: 0,
    totalTodayHours: '',
    totalNonBillableHours: '',
    totalBillableHours: '',
    totalWeekHours: '',
  };
  showButton = false;
  buttonText: string = TimeSheetButtonText.submitForApproval;
  moduleId = Modules.Timelog;

  displayedColumns: string[] = [];
  isDayView = false;
  copyTimeLogModel: CopyTimeLogModel;
  timeModeId?: number;
  timeMode = TimeMode;
  timelogData: TimeModule[];
  deleteTimeSheetData: DeleteTimelogByWeekModel;
  todayDate? = '';
  today = new Date();
  timesheetData: TimeLogModel;

  timerDayView = false;
  timerStartColumIndex?: number;
  timerStartRowIndex?: number;
  timerPauseColumIndex?: number;
  timerPauseRowIndex?: number;
  timerElementDayView: any;

  totalHoursInFooter = 0;
  totalMinsInFooter = 0;
  totalHours = 0;
  totalMins = 0;
  seconds = 0;
  duration: string;
  saveTimesheetData = false;
  isRegularUser = this.globalComponent.isRegularUser();

  triggerTimehseetListData: Subject<any> = new Subject<any>();
  listParameters: MainListParameters = new MainListParameters();
  triggerUserId: BehaviorSubject<any> = new BehaviorSubject<any>(
    this.selectedUser
  );

  triggerSearchValue: BehaviorSubject<any> = new BehaviorSubject<any>('');

  @ViewChild(TimesheetListComponent, { static: false })
  timesheetListDetails;
  dialog: MatDialog;
  store: Store;
  formBuilder: UntypedFormBuilder;
  datepipe: DatePipe;
  notifier: NotificationService;
  spinner: NgxSpinnerService;
  timeService: TimeService;
  activatedRoute: ActivatedRoute;
  isCalendarView = false;
  subscriptionRouting: Subscription;
  commonService: CommonService;

  timelogAction = TimelogAction;
  dropdownSettings: IDropdownSettings = {};
  selectedTimelogStatus = '-1';
  selectedHoursType = '-1';
  selectedJobStatus = '-1';
  clientList: SideListModel[];
  selectedClientItems: any = [];
  jobList: ListModel[];
  selectedJobItems: any = [];
  userList: UserModel[];
  selectedUserItems: any = [];
  selectedClientIds: Guid[] = [];
  selectedJobIds: Guid[] = [];
  selectedUserIds: Guid[] = [];
  exportType = ExportType;

  minimumChargeableTime?: string;
  applyMinimumChargeableTime = false;

  //#region  Date Filter Changes
  filterTypes = FilterTypes;
  filter = 1;
  showCalendar = false;
  calendarForm: FormGroup;
  timesheetStartDate = new FormControl({ value: new Date(), disabled: true });
  timesheetEndDate = new FormControl({ value: new Date(), disabled: true });
  start: string = '';
  end: string = '';
  //#endregion

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    public injector: Injector,
    private globalComponent: GlobalComponent
  ) {
    this.store = this.injector.get<Store>(Store);
    this.formBuilder =
      this.injector.get<UntypedFormBuilder>(UntypedFormBuilder);
    this.dialog = this.injector.get<MatDialog>(MatDialog);
    this.datepipe = this.injector.get<DatePipe>(DatePipe);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.timeService = this.injector.get<TimeService>(TimeService);
    this.activatedRoute = this.injector.get<ActivatedRoute>(ActivatedRoute);
    this.commonService = this.injector.get<CommonService>(CommonService);

    this.todayDate = this.datepipe.transform(this.today, 'EE dd-MMM') ?? '';

    this.dropdownSettings = {
      singleSelection: false,
      idField: 'universalId',
      textField: 'name',
      selectAllText: 'Select All',
      unSelectAllText: 'Unselect All',
      itemsShowLimit: 3,
      allowSearchFilter: true,
    };
  }

  ngOnInit(): void {
    this.setForm();
    this.subscriptionRouting = this.activatedRoute.paramMap.subscribe(
      (params) => {
        if (params.keys.length > 0) {
          this.onAddTimeSheetClick();
        }
      }
    );

    this.commonService.reloadPage$.subscribe((res) => {
      if (res) {
        this.getList(true);
      }
    });

    if (!this.isRegularUser) this.bindUsers();
    this.getTimeMode();
    this.getStartWeekAndEndWeek(false);

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        if (this.isCalendarView) {
          this.triggerSearchValue.next(this.search);
        } else {
          this.getList();
        }
      });
  }

  copyTimeLog(): void {
    this.copyTimeLogModel = {
      userId: this.selectedUser,
      startDate:
        this.datepipe.transform(
          this.timesheetForm.controls.start.value,
          'yyyy-MM-dd'
        ) ?? '',
      endDate:
        this.datepipe.transform(
          this.timesheetForm.controls.end.value,
          'yyyy-MM-dd'
        ) ?? '',
    };

    this.store
      .dispatch(new CopyTimeLog(this.copyTimeLogModel))
      .subscribe((res) => {
        this.getList();
      });
  }

  getList(isSort = false): any {
    if (this.isDayView) {
      this.getDayTimelog(isSort);
    } else {
      this.getWeekTimelogs(isSort);
    }
  }

  getWeekParams(isSort = false) {
    this.spinner.show();

    const timelogParams: TimelogParameter = {
      startDate: this.datepipe
        .transform(this.timesheetForm.controls.start.value, 'yyyy-MM-dd')
        ?.toString(),
      endDate: this.datepipe
        .transform(this.timesheetForm.controls.end.value, 'yyyy-MM-dd')
        ?.toString(),
      search: this.search ?? '',
      status: TimelogAction['All Time Statuses'],
      userId: this.selectedUser,
      isDayView: this.isDayView,
      isSort: isSort,
    };

    return timelogParams;
  }

  getWeekTimelogs(isSort = false): void {
    this.store
      .dispatch(new GetUserWeekTimelogs(this.getWeekParams(isSort)))
      .subscribe((res) => {
        this.timelog = res.time.timelogs;
        this.timelogStatus = this.timelog.status!;
        this.setButtonText();
        if (this.timelog.data !== null) {
          this.showButton = this.timelog.data.length > 1;
          const filteredArray = this.timelog.data.filter(
            (x) => +x[16]?.value === TimelogActionStatus.CanEditOrDelete
          );
          this.showButton = filteredArray.length > 0;
        }

        this.displayedColumns = this.timelog.columns;

        const obj = {
          isDayView: this.isDayView,
          isFromOverview: false,
          timelogData: this.timelog,
          displayedColumns: this.displayedColumns,
          timeModeId: this.timeModeId,
          isSort: isSort,
        };
        this.triggerTimehseetListData.next(obj);
      });
  }

  getDayParams(isSort = false) {
    this.spinner.show();

    const dayTimelogParams: DayTimelogParameters = {
      currentDate: this.datepipe
        .transform(this.timesheetForm.controls.date.value, 'yyyy-MM-dd')
        ?.toString(),
      search: this.search ?? '',
      status: TimelogAction['All Time Statuses'],
      userId: this.selectedUser,
      isSort: isSort,
    };

    return dayTimelogParams;
  }

  getDayTimelog(isSort = false): void {
    this.store
      .dispatch(new GetUserDayTimelog(this.getDayParams(isSort)))
      .subscribe((res) => {
        this.timelog = res.time.timelogs;
        this.timelogStatus = this.timelog.status!;
        this.setButtonText();
        if (this.timelog.data !== null) {
          this.showButton = this.timelog.data.length > 1;
          const filteredArray = this.timelog.data.filter(
            (x) => +x[10]?.value === TimelogActionStatus.CanEditOrDelete
          );
          this.showButton = filteredArray.length > 0;
        }

        this.displayedColumns = this.timelog.columns;

        const obj = {
          isDayView: this.isDayView,
          isFromOverview: false,
          timelogData: this.timelog,
          displayedColumns: this.displayedColumns,
          timeModeId: this.timeModeId,
          isSort: isSort,
        };
        this.triggerTimehseetListData.next(obj);
      });
  }

  openTimelogDialog() {
    const dialogRef = this.dialog.open(AddTimelogComponent, {
      data: {
        moduleId: Modules.Time,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log(`Dialog result: ${result}`);
    });
  }

  toggleCalendarView(): void {
    this.triggerUserId.next(this.selectedUser);
    this.isCalendarView = !this.isCalendarView;
    if (!this.isCalendarView) {
      this.isDayView = false;
      setTimeout(() => {
        this.setDateToToday();
      }, 2000);
    }
  }

  toggleDayView(): void {
    if (this.isCalendarView) {
      this.isCalendarView = false;
    } else {
      this.isDayView = !this.isDayView;
    }
    this.setDateToToday();
  }

  setForm(): void {
    this.timesheetForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
      date: new FormControl<string | null>(''),
    });

    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
  }

  getStartWeekAndEndWeek(isFilterApplied: boolean): void {
    this.store.dispatch(new GetStartWeekAndEndWeek()).subscribe((res) => {
      if (!isFilterApplied) {
        this.startDate.setValue(
          res.setting.startWeekAndEndWeek.startDate ?? null
        );
        this.endDate.setValue(res.setting.startWeekAndEndWeek.endDate ?? null);

        this.currentDate.setValue(new Date() ?? null);
        this.timesheetForm = this.formBuilder.group({
          start: new FormControl<Date | null>(this.startDate.value),
          end: new FormControl<Date | null>(this.endDate.value),
          date: new FormControl<Date | null>(this.currentDate.value),
        });

        this.getList();
      } else {
        this.timesheetStartDate.setValue(
          res.setting.startWeekAndEndWeek.startDate ?? null
        );
        this.timesheetEndDate.setValue(
          res.setting.startWeekAndEndWeek.endDate ?? null
        );

        this.calendarForm = this.formBuilder.group({
          start: new FormControl<Date | null>(this.timesheetStartDate.value),
          end: new FormControl<Date | null>(this.timesheetEndDate.value),
        });
      }
    });
  }

  addWeek(e: any, isFilterApplied: boolean): void {
    e.stopPropagation();
    if (!isFilterApplied) {
      this.timesheetForm = this.formBuilder.group({
        start: new Date(
          new Date(this.timesheetForm.controls.end.value).setDate(
            new Date(this.timesheetForm.controls.end.value).getDate() + 1
          )
        ),
        end: new Date(
          new Date(this.timesheetForm.controls.end.value).setDate(
            new Date(this.timesheetForm.controls.end.value).getDate() + 7
          )
        ),
      });

      this.startDate.setValue(this.timesheetForm.controls.start.value);
      this.endDate.setValue(this.timesheetForm.controls.end.value);

      this.getList();
    } else {
      this.calendarForm = this.formBuilder.group({
        end: new Date(
          new Date(this.calendarForm.controls.start.value).setDate(
            new Date(this.calendarForm.controls.start.value).getDate() - 1
          )
        ),
        start: new Date(
          new Date(this.calendarForm.controls.start.value).setDate(
            new Date(this.calendarForm.controls.start.value).getDate() - 7
          )
        ),
      });

      this.timesheetStartDate.setValue(this.calendarForm.controls.start.value);
      this.timesheetEndDate.setValue(this.calendarForm.controls.end.value);
    }
  }

  setDateToToday(): any {
    this.getStartWeekAndEndWeek(false);
  }

  lessWeek(e: any, isFilterApplied: boolean): void {
    e.stopPropagation();
    if (!isFilterApplied) {
      this.timesheetForm = this.formBuilder.group({
        end: new Date(
          new Date(this.timesheetForm.controls.start.value).setDate(
            new Date(this.timesheetForm.controls.start.value).getDate() - 1
          )
        ),
        start: new Date(
          new Date(this.timesheetForm.controls.start.value).setDate(
            new Date(this.timesheetForm.controls.start.value).getDate() - 7
          )
        ),
      });

      this.startDate.setValue(this.timesheetForm.controls.start.value);
      this.endDate.setValue(this.timesheetForm.controls.end.value);

      this.getList();
    } else {
      this.calendarForm = this.formBuilder.group({
        end: new Date(
          new Date(this.calendarForm.controls.start.value).setDate(
            new Date(this.calendarForm.controls.start.value).getDate() - 1
          )
        ),
        start: new Date(
          new Date(this.calendarForm.controls.start.value).setDate(
            new Date(this.calendarForm.controls.start.value).getDate() - 7
          )
        ),
      });

      this.timesheetStartDate.setValue(this.calendarForm.controls.start.value);
      this.timesheetEndDate.setValue(this.calendarForm.controls.end.value);
    }
  }

  dateRangeChange(
    dateRangeStart: any,
    dateRangeEnd: any,
    isFilterApplied: boolean
  ): void {
    if (!isFilterApplied) {
      if (dateRangeStart !== '' && dateRangeEnd !== '') {
        this.getList();
      }
    }
  }

  onSearch(event: any): void {
    this.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  onUsersSelectionChange(userId: Guid): void {
    this.selectedUser = userId;
    if (this.isCalendarView) {
      this.triggerUserId.next(this.selectedUser);
    } else {
      this.getList();
    }
  }

  bindUsers(): void {
    this.store
      .dispatch(new GetUsersByPermission())
      .pipe(
        tap((res) => {
          this.allUsers = res.user.usersByPermissionList;
        })
      )
      .subscribe();
  }

  onTimesheetSave(): void {
    if (this.isDayView && this.timerStartColumIndex !== undefined) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            moduleName: ModuleName.Time,
            type: ConfirmationType.StopTimeSheet,
            headerText: NotificationHeader.stopTimerConfirmation,
            detailText: NotificationDetails.stopTimerDetailText,
            totalNumberOfRecordSelected: 1,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          this.onStopTimerDayView(
            this.timerElementDayView,
            this.timerStartColumIndex ?? 0
          );
          if (this.saveTimesheetData) {
            this.save();
          }
        });
    } else {
      this.save();
    }
  }

  save(): void {
    if (this.minimumChargeableTime !== '00:00') {
      this.checkValidMinimumChargeableTime();
    } else {
      this.saveTimelog();
    }
  }

  saveTimelog(): void {
    const selectedCells = this.timesheetListDetails.selectedCells;
    this.timesheetListDetails.timelog.data.forEach((element, index) => {
      selectedCells.forEach((cell) => {
        if (index === cell.rowIndex) {
          element[cell.columnIndex].isApplyMinimumTime =
            this.applyMinimumChargeableTime;
        }
      });
    });

    this.timesheetData = {
      columns: this.timesheetListDetails.timelog.columns,
      data: this.timesheetListDetails.timelog.data,
      allDates: this.timesheetListDetails.timelog.allDates,
      userId: this.selectedUser,
      currentDate: this.timesheetListDetails.timelog.currentDate,
    };

    let actionName;
    switch (this.isDayView) {
      case true:
        actionName = SaveWeekTimeLogByUniversalId;
        break;
      case false:
        actionName = SaveWeekTimelog;
        break;
    }

    this.store
      .dispatch(new actionName(this.timesheetData, TimelogAction.Unsubmitted))
      .subscribe((res) => {
        this.notifier.success(
          NotificationHeader.success,
          NotificationTextMessage.savedTimelog
        );
        this.getList();
      });
  }

  checkValidMinimumChargeableTime(): any {
    const minimumChargeableMinutes =
      this.minimumChargeableTime?.split(':')[1] ?? '00';

    const data = this.timesheetListDetails.timelog.data;
    const selectedCells = this.timesheetListDetails.selectedCells;

    if (data.length > 1 && selectedCells.length > 0) {
      let breakOuterLoop = false;
      for (let index = 0; index < data.length - 1 && !breakOuterLoop; index++) {
        for (let i = 0; i < selectedCells.length && !breakOuterLoop; i++) {
          const element =
            data[selectedCells[i].rowIndex][selectedCells[i].columnIndex].value;

          const currentMinutes = element.split(':')[1] ?? '00';

          const acceptableRanges: Array<[number, number]> = [];

          for (let i = 1; i <= 59; i += +minimumChargeableMinutes) {
            acceptableRanges.push([i, i + (+minimumChargeableMinutes - 2)]);
          }

          const isInUnacceptableRange = acceptableRanges.some(
            ([start, end]) => +currentMinutes >= start && +currentMinutes <= end
          );

          if (currentMinutes !== '00' && isInUnacceptableRange) {
            breakOuterLoop = true;
            let detailText: string =
              NotificationDetails.minimumChargeableTimeMessage;

            let minutes = '00';
            switch (this.minimumChargeableTime) {
              case '00:15':
                minutes = '15';
                break;

              case '00:30':
                minutes = '30';
                break;

              case '00:45':
                minutes = '45';
                break;

              case '00:59':
                minutes = '59';
                break;

              default:
                break;
            }
            detailText = detailText.replace('#time', minutes);

            this.dialog
              .open(ConfirmationBoxComponent, {
                data: {
                  moduleId: Modules.Time,
                  type: ConfirmationType.ApplyMinimumChargeableTime,
                  headerText:
                    NotificationHeader.applyMinimumChargeableTimeConfirmation,
                  detailText: detailText,
                  totalNumberOfRecordSelected: 1,
                },
              })
              .afterClosed()
              .subscribe((result) => {
                this.applyMinimumChargeableTime = false;
                if (result) {
                  this.applyMinimumChargeableTime = true;
                }

                this.saveTimelog();
              });
          }
        }
      }
      if (!breakOuterLoop) {
        this.saveTimelog();
      }
    } else {
      this.saveTimelog();
    }
  }

  onSubmitClick(): void {
    if (this.isDayView && this.timerStartColumIndex !== undefined) {
      this.onTimesheetSave();
    } else {
      this.onSubmit();
    }
  }

  dataSubmit(): void {
    this.timelogData = [];

    const startDate = this.isDayView
      ? this.timesheetForm.controls.date.value
      : this.timesheetForm.controls.start.value;
    const endDate = this.isDayView
      ? this.timesheetForm.controls.date.value
      : this.timesheetForm.controls.end.value;

    if (this.selectedUser === this.defaultGuid) {
      this.timesheetListDetails.timelog.data.forEach((element, index) => {
        if (index < this.timesheetListDetails.timelog.data.length - 1) {
          const status = this.isDayView
            ? +element[10]?.value
            : +element[16]?.value;
          if (status === TimelogActionStatus.CanEditOrDelete) {
            this.timelogData.push({
              startDate: this.datepipe
                .transform(startDate, 'yyyy-MM-dd')
                ?.toString(),
              endDate: this.datepipe
                .transform(endDate, 'yyyy-MM-dd')
                ?.toString(),
              userId: this.isDayView ? element[9]?.value : element[15]?.value,
            });
          }
        }
      });
    } else {
      this.timelogData.push({
        startDate: this.datepipe.transform(startDate, 'yyyy-MM-dd')?.toString(),
        endDate: this.datepipe.transform(endDate, 'yyyy-MM-dd')?.toString(),
        userId: this.selectedUser,
      });
    }
  }

  onSubmit(): void {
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
          this.getList();
        }
      });
  }

  onEditTimeSheetClick(element): void {
    let userId;

    if ((this.isDayView ? element[4]?.value : element[10].value) === '') {
      userId =
        this.selectedUser ?? this.globalComponent.getDefaultUniversalId();
    } else {
      userId = this.isDayView ? element[9]?.value : element[15].value;
    }

    this.dialog
      .open(AddTimelogComponent, {
        data: {
          moduleId: Modules.Time,
          universalId: this.isDayView ? element[11]?.value : this.defaultGuid,
          jobId: this.isDayView ? element[5]?.value : element[11]?.value,
          clientId: this.isDayView ? element[6]?.value : element[12].value,
          taskId: this.isDayView ? element[7]?.value : element[13].value,
          subTaskId: this.isDayView ? element[8]?.value : element[14].value,
          userId: userId,
          showTimer: false,
          isAddMode: this.isDayView
            ? element[4]?.value
            : element[10].value === '',
          date: this.isDayView
            ? this.timesheetForm.controls.date.value
            : moment(new Date()).toDate(),
          startDate: this.datepipe
            .transform(this.timesheetForm.controls.start.value, 'yyyy-MM-dd')
            ?.toString(),
          endDate: this.datepipe
            .transform(this.timesheetForm.controls.end.value, 'yyyy-MM-dd')
            ?.toString(),
          isDayView: this.isDayView,
          isCalendarView: false,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.getList(true);
        }
      });
  }

  onChange(element: any, index: number): void {}

  onDeleteClick(element: any): void {
    let universalId = Guid.EMPTY as unknown as Guid;
    if (this.isDayView) {
      universalId = element[11]?.value;
    }

    this.deleteTimeSheetData = {
      startDate: this.datepipe
        .transform(this.timesheetForm.controls.start.value, 'yyyy-MM-dd')
        ?.toString(),
      endDate: this.datepipe
        .transform(this.timesheetForm.controls.end.value, 'yyyy-MM-dd')
        ?.toString(),
      jobId: this.isDayView ? element[5]?.value : element[11].value,
      taskId: this.isDayView ? element[7]?.value : element[13].value,
      subTaskId: this.isDayView ? element[8]?.value : element[14].value,
      userId: this.isDayView ? element[9]?.value : element[15].value,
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
          id: universalId,
          listOfData: this.deleteTimeSheetData,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.getList();
        }
      });
  }

  getTimeMode(): void {
    this.store
      .dispatch(new GetSettingsData())
      .pipe(
        tap(() => {
          this.timeModeId = this.store.selectSnapshot(
            SettingsState.getSettingData
          ).timeModel;

          this.minimumChargeableTime = this.store.selectSnapshot(
            SettingsState.getSettingData
          ).minimumChargeableTime;
        })
      )
      .subscribe();
  }

  getTotalSubmittedRecords(): any {
    const submittedRecords = this.timesheetListDetails.timelog.data.filter(
      (x) =>
        (this.isDayView ? +x[10]?.value : +x[16]?.value) ===
        TimelogActionStatus.CanEditOrDelete
    );

    return submittedRecords.length ?? 0;
  }

  onStartTimerDayView(
    element: any,
    columnIndex: number,
    rowIndex: number
  ): void {
    if (
      (this.timerStartColumIndex !== undefined &&
        this.timerStartRowIndex !== undefined) ||
      (this.timerPauseColumIndex !== undefined &&
        this.timerPauseRowIndex !== undefined &&
        this.timerPauseColumIndex === columnIndex &&
        this.timerPauseRowIndex !== rowIndex)
    ) {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.timeAlreadyStartedMessage
      );
      return;
    }

    this.timeService.timerStartMethodDayView(element, columnIndex);

    this.timerStartColumIndex = columnIndex;
    this.timerStartRowIndex = rowIndex;
    this.timerElementDayView = element;
  }

  onStopTimerDayView(element: any, columnIndex: number): void {
    this.timeService.timerStopMethod();

    this.timerStartColumIndex = undefined;
    this.timerStartRowIndex = undefined;
    this.timerPauseColumIndex = undefined;
    this.timerPauseRowIndex = undefined;
    this.calculateDuration(element[columnIndex]);
    element[columnIndex] = this.duration;
    this.onChange(element, columnIndex);
    this.saveTimesheetData = true;
  }

  onPauseTimerDayView(columnIndex: number, rowIndex: number): void {
    this.timeService.timerPauseMethod();
    this.timerStartColumIndex = undefined;
    this.timerStartRowIndex = undefined;
    this.timerPauseColumIndex = columnIndex;
    this.timerPauseRowIndex = rowIndex;
  }

  calculateDuration(val: string): void {
    this.totalHours = parseFloat(val.split(':')[0]);
    this.totalMins = parseFloat(val.split(':')[1]);
    if (val.split(':')[2] > '01') {
      this.totalMins += 1;
    }

    this.duration =
      this.totalHours.toLocaleString('en-US', {
        minimumIntegerDigits: 2,
        useGrouping: false,
      }) +
      ':' +
      this.totalMins.toLocaleString('en-US', {
        minimumIntegerDigits: 2,
        useGrouping: false,
      });
  }

  setButtonText(): void {
    if (this.timelogStatus === TimelogAction.Unsubmitted) {
      this.buttonText = TimeSheetButtonText.submitForApproval;
    } else {
      this.buttonText = TimeSheetButtonText.reSubmitForApproval;
    }
  }

  onAddTimeSheetClick(isSort = false): void {
    this.dialog
      .open(AddTimelogComponent, {
        data: {
          moduleId: Modules.Time,
          userId: this.selectedUser,
          jobId: this.defaultGuid,
          subTaskId: this.defaultGuid,
          isAddMode: true,
          isCalendarView: this.isCalendarView,
          date: this.isDayView
            ? this.timesheetForm.controls.date.value
            : new Date(),
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.getList(isSort);
          this.triggerUserId.next(this.selectedUser);
        }
      });
  }

  ngOnDestroy(): void {
    this.subscriptionRouting?.unsubscribe();
    this.searchSubscription.unsubscribe();
  }

  getClients(): void {
    this.store
      .dispatch(new GetAllClientList())
      .pipe(
        tap((res) => {
          this.clientList = res.client.allClient;
        })
      )
      .subscribe();
  }

  onClientDeselect(item: any) {
    this.selectedClientItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedClientItems.splice(i, 1);
      }
    });
  }

  onDeSelectAllClients() {
    this.selectedClientItems = [];
  }

  onSelectAllClients(items: any) {
    this.selectedClientItems = items;
  }

  getAllJobs(): void {
    this.store
      .dispatch(new GetAllJobs())
      .pipe(
        tap((res) => {
          this.jobList = res.job.allJobs;
        })
      )
      .subscribe();
  }

  onSelectAllJobs(items: any) {
    this.selectedJobItems = items;
  }

  onJobDeSelect(item: any) {
    this.selectedJobItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedJobItems.splice(i, 1);
      }
    });
  }

  onDeSelectAllJobs() {
    this.selectedJobItems = [];
  }

  getUsers(): void {
    this.store
      .dispatch(new GetAllUsers())
      .pipe(
        tap((res) => {
          let userList = res.user.allUsers;
          let temp: any = [];
          userList.forEach((element) => {
            temp.push({
              universalId: element.universalId,
              name: element.fullName,
            });
          });
          this.userList = temp;
        })
      )
      .subscribe();
  }

  onSelectAllUsers(items: any) {
    this.selectedUserItems = items;
  }

  onUserDeSelect(item: any) {
    this.selectedUserItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedUserItems.splice(i, 1);
      }
    });
  }

  onDeSelectAllUsers() {
    this.selectedUserItems = [];
  }

  export(): void {
    if (this.timelog.data.length > 0) {
      this.spinner.show();
      this.selectedClientItems?.forEach((element) => {
        this.selectedClientIds.push(element.universalId);
      });
      this.selectedUserItems?.forEach((element) => {
        this.selectedUserIds.push(element.universalId);
      });
      this.selectedJobItems?.forEach((element) => {
        this.selectedJobIds.push(element.universalId);
      });

      const exportParams: TimesheetExportParams = {
        dateFilter: this.filter,
        startDate: this.datepipe
          .transform(this.calendarForm.controls.start.value, 'yyyy-MM-dd')
          ?.toString(),
        endDate: this.datepipe
          .transform(this.calendarForm.controls.end.value, 'yyyy-MM-dd')
          ?.toString(),
        hoursType: +this.selectedHoursType,
        status: +this.selectedTimelogStatus,
        clientIds: this.selectedClientIds,
        jobStatus: +this.selectedJobStatus,
        jobIds: this.selectedJobIds,
        userIds: this.selectedUserIds,
      };

      this.store.dispatch(new ExportTimesheet(exportParams)).subscribe(
        () => {
          this.spinner.hide();
        },
        (error) => {
          this.spinner.hide();
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      );
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  cancelClick(): void {
    this.filter = 1;
    this.showCalendar = false;
    this.getStartWeekAndEndWeek(true);
    this.selectedTimelogStatus = '-1';
    this.selectedHoursType = '-1';
    this.selectedJobStatus = '-1';
    this.selectedClientItems = [];
    this.selectedJobItems = [];
    this.selectedUserItems = [];
    this.selectedClientIds = [];
    this.selectedJobIds = [];
    this.selectedUserIds = [];
  }

  onSelectionChange(val: any): void {
    this.filter = +val;

    if (this.filter === 9) {
      this.showCalendar = true;
      this.getStartWeekAndEndWeek(true);
    } else {
      this.showCalendar = false;
      this.dataChangeFromHeader();
    }
  }

  dataChangeFromHeader(): void {
    this.end =
      this.filter < 9
        ? ''
        : this.datepipe.transform(
            this.calendarForm.controls.end.value,
            'yyyy-MM-dd'
          )!;
    this.start =
      this.filter < 9
        ? ''
        : this.datepipe.transform(
            this.calendarForm.controls.start.value,
            'yyyy-MM-dd'
          )!;
  }

  onCurrentDateChange(): void {
    this.getList();
  }

  onExportClick(): void {
    this.getClients();
    this.getAllJobs();
    this.getUsers();
  }
}
