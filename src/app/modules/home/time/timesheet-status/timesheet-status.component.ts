import { FlatTreeControl } from '@angular/cdk/tree';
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
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import {
  MatTreeFlatDataSource,
  MatTreeFlattener,
} from '@angular/material/tree';
import { ActivatedRoute } from '@angular/router';
import {
  ActionType,
  CommonNotificationText,
  ExportType,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  TimeModuleSelectedTab,
  TimeNoteDetailText,
  TimelogStatus,
  TimelogTypeList,
} from '@app/core/enums';
import {
  GlobalComponent,
  JobTimelogParams,
  MainListParameters,
  SideListModel,
  TimeModule,
  UserTimeLogDetails,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  ExportTimelog,
  GetStartWeekAndEndWeek,
  GetTimelogByUser,
  GetTimelogByWeek,
  GetUsersByPermission,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';
import { TimeExpenseConfirmationComponent } from '../../common/time-expense-confirmation/time-expense-confirmation.component';
import { TimelogOverviewComponent } from '../../common/timelog-overview/timelog-overview.component';
import {
  TimelogByUserListFlatNode,
  TimelogByUserListNode,
  TimelogByWeekListFlatNode,
  TimelogByWeekListNode,
} from '../../jobs/job-details/job-details-timelog/job-details-timelog.component';

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-timesheet-status',
  templateUrl: './timesheet-status.component.html',
  styleUrls: ['./timesheet-status.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class TimesheetStatusComponent implements OnInit {
  displayedColumns: string[] = [
    'user',
    'manager',
    'totalhours',
    'billable',
    'nonbillable',
    'amount',
    'cost',
  ];

  isShowFooter: boolean = false;
  showOverview = false;
  moduleId = Modules.Time;
  modules = Modules;
  toggleAll = false;
  listParameters: MainListParameters = new MainListParameters();
  commonNotificationText = CommonNotificationText;
  @ViewChild(MatSort) sort: MatSort;
  subscriptionRouting: Subscription;
  userList: SideListModel[];
  selectedUserIds: Guid[] = [];
  timesheetForm: FormGroup;
  selectedTypeId = 0;
  selectedStatus = TimelogStatus.Unsubmitted;
  timelogTypes = TimelogTypeList;
  startDate = new FormControl({ value: new Date(), disabled: true });
  endDate = new FormControl({ value: new Date(), disabled: true });
  jobId = Guid.EMPTY as unknown as Guid;
  isHideSideList = false;
  ids: Array<Guid>;
  jobTimelogSubscription: Subscription;
  istoggleSideList = true;
  isShowSideListAction = false;
  timeModule: TimeModule;
  timelogData: TimeModule[];
  unsubmittedListAdmin: UserTimeLogDetails[];
  isAllSelected = false;
  totalSelectedRecords = 0;
  selectedStartDate = '';
  selectedEndDate = '';
  defaultGuid = Guid.EMPTY as unknown as Guid;
  exportType = ExportType;
  jobTimelogParams = new JobTimelogParams();
  isRegularUser = this.globalComponent.isRegularUser();

  triggerTimelogOverviewData: BehaviorSubject<any> = new BehaviorSubject<any>(
    null
  );

  @Output()
  readonly reloadSideList = new EventEmitter<any>();

  @ViewChild(TimelogOverviewComponent, { static: false })
  timelogOverviewDetails;

  userIdToTimeOverview: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  displayedTimelogByUserColumns: string[] = [
    'fullName',
    'totalHours',
    'totalBillableHours',
    'totalNonBillableHours',
    'totalAmount',
    'totalCost',
  ];

  displayedTimelogByWeekColumns: string[] = [
    'weekName',
    'totalHours',
    'totalBillableHours',
    'totalNonBillableHours',
    'totalAmount',
    'totalCost',
  ];

  timelogTypeList: any[] = [
    {
      value: TimelogTypeList.ByUser,
      name: 'By User',
    },
    {
      value: TimelogTypeList.ByWeek,
      name: 'By Week',
    },
  ];

  @Input() triggerTimeOverviewData: any;
  @Input() triggerHasOverviewData: any;
  showFooterButton: boolean = true;

  _Activatedroute: ActivatedRoute;
  store: Store;
  formBuilder: FormBuilder;
  datepipe: DatePipe;
  dialog: MatDialog;
  notifier: NotificationService;
  spinner: NgxSpinnerService;
  commonService: CommonService;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    public injector: Injector,
    private globalComponent: GlobalComponent
  ) {
    this.store = this.injector.get<Store>(Store);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
    this.datepipe = this.injector.get<DatePipe>(DatePipe);
    this._Activatedroute = this.injector.get<ActivatedRoute>(ActivatedRoute);
    this.formBuilder = this.injector.get<FormBuilder>(FormBuilder);
    this.dialog = this.injector.get<MatDialog>(MatDialog);
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.commonService = this.injector.get<CommonService>(CommonService);
  }

  ngOnInit(): void {
    this.setForm();
    if (!this.isRegularUser) this.getUsers();
    this.getStartWeekAndEndWeek();

    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        const currentUrl = this._Activatedroute.snapshot['_routerState'].url
          .split('/')
          .pop();

        if (currentUrl.includes('unsubmitted')) {
          this.moduleId = Modules.TimeUnsubmitted;
          this.selectedStatus = TimelogStatus.Unsubmitted;
        } else if (currentUrl.includes('pfa')) {
          this.moduleId = Modules.TimePFA;
          this.selectedStatus = TimelogStatus.PFA;
        } else if (currentUrl.includes('approved')) {
          this.moduleId = Modules.TimeApproved;
          this.selectedStatus = TimelogStatus.Approved;
        } else if (currentUrl.includes('rejected')) {
          this.moduleId = Modules.TimeRejected;
          this.selectedStatus = TimelogStatus.Rejected;
        }
      }
    );

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.getList();
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  hasOverviewData(res: boolean): void {
    this.showFooterButton = res;
  }

  setForm(): void {
    this.timesheetForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
  }

  updateTimeOverviewData(userId): void {
    this.timelogData = [];
    const obj = {
      userId: userId,
      startDate: this.datepipe
        .transform(
          this.timelogOverviewDetails.timesheetForm.controls.start.value,
          'yyyy-MM-dd'
        )
        ?.toString(),
      endDate: this.datepipe
        .transform(
          this.timelogOverviewDetails.timesheetForm.controls.end.value,
          'yyyy-MM-dd'
        )
        ?.toString(),
    };
    this.timelogData.push(obj);
    this.triggerTimelogOverviewData.next(this.timelogData);
  }

  getStartWeekAndEndWeek(): void {
    this.store.dispatch(new GetStartWeekAndEndWeek()).subscribe((res) => {
      this.startDate.setValue(
        res.setting.startWeekAndEndWeek.startDate ?? null
      );
      this.endDate.setValue(res.setting.startWeekAndEndWeek.endDate ?? null);

      this.timesheetForm = this.formBuilder.group({
        start: new FormControl<Date | null>(this.startDate.value),
        end: new FormControl<Date | null>(this.endDate.value),
      });

      this.getList();
    });
  }

  addWeek(e: any): void {
    e.stopPropagation();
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
  }

  setDateToToday(): any {
    this.getStartWeekAndEndWeek();
  }

  lessWeek(e: any): void {
    e.stopPropagation();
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
  }

  dateRangeChange(dateRangeStart: any, dateRangeEnd: any): void {
    if (dateRangeStart !== '' && dateRangeEnd !== '') {
      this.getList();
    }
  }

  getUsers(): void {
    this.store
      .dispatch(new GetUsersByPermission())
      .pipe(
        tap((res) => {
          this.userList = res.user.usersByPermissionList;
        })
      )
      .subscribe();
  }

  overviewClick(element?: any) {
    this.dataSubmit(element);
    this.showOverview = true;
    this.userIdToTimeOverview.next(this.timelogData[0].userId);
    this.timelogData[0].selectedStatus = this.selectedStatus;
    this.triggerTimelogOverviewData.next(this.timelogData);
  }

  closeClick() {
    this.showOverview = false;
    this.getList();
  }

  showSideListAction(val: any): void {
    this.isShowSideListAction = val;
  }

  toggleSideList(): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  getList(): void {
    if (this.selectedTypeId === TimelogTypeList.ByUser) {
      this.setDisplayedColumnsByUser();
      this.getTimeLogByUser();
    } else {
      this.setDisplayedColumnsByWeek();
      this.getTimeLogByWeek();
    }
  }

  setDisplayedColumnsByUser(): void {
    if (this.isRegularUser) {
      this.displayedTimelogByUserColumns =
        this.displayedTimelogByUserColumns.filter(
          (element) => element !== 'totalAmount' && element !== 'totalCost'
        );
    }
  }

  setDisplayedColumnsByWeek(): void {
    if (this.isRegularUser) {
      this.displayedTimelogByWeekColumns =
        this.displayedTimelogByWeekColumns.filter(
          (element) => element !== 'totalAmount' && element !== 'totalCost'
        );
    }
  }

  getTimeLogByUser(): void {
    this.store
      .dispatch(new GetTimelogByUser(this.getParams()))
      .subscribe((res) => {
        this.timelogByUserDataSource.data = res.time.jobTimelogsByUser;
      });
  }

  getParams(): any {
    this.spinner.show();

    this.jobTimelogParams = {
      startDate: this.datepipe
        .transform(this.timesheetForm.controls.start.value, 'yyyy-MM-dd')
        ?.toString(),
      endDate: this.datepipe
        .transform(this.timesheetForm.controls.end.value, 'yyyy-MM-dd')
        ?.toString(),
      status: +this.selectedStatus,
      userIds: this.selectedUserIds,
      search: this.listParameters.search,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
    };

    return this.jobTimelogParams;
  }

  private transformerByUser = (node: TimelogByUserListNode, level: number) => {
    return {
      expandable: !!node.weekData && node.weekData.length > 0,
      weekData: node.weekData,
      userId: node.userId,
      fullName: node.fullName,
      weekName: node.weekName,
      userType: node.userType,
      totalHours: node.totalHours,
      totalBillableHours: node.totalBillableHours,
      totalNonBillableHours: node.totalNonBillableHours,
      totalAmount: node.totalAmount,
      totalCost: node.totalCost,
      weekStartDate: node.weekStartDate,
      weekEndDate: node.weekEndDate,
      isSelected: node.isSelected,
      level,
    };
  };

  treeControlByUser = new FlatTreeControl<TimelogByUserListFlatNode>(
    (node) => node.level,
    (node) => node.expandable
  );

  // tslint:disable-next-line:member-ordering
  treeFlattenerByUser = new MatTreeFlattener(
    this.transformerByUser,
    (node) => node.level,
    (node) => node.expandable,
    (node) => node.weekData
  );

  // tslint:disable-next-line:member-ordering
  timelogByUserDataSource = new MatTreeFlatDataSource(
    this.treeControlByUser,
    this.treeFlattenerByUser
  );

  getLevel = (node: TimelogByUserListFlatNode) => node.level;

  getByUserParentNode(
    node: TimelogByUserListFlatNode
  ): TimelogByUserListFlatNode | null {
    const currentLevel = this.getLevel(node);

    if (currentLevel < 1) {
      return null;
    }

    const startIndex = this.treeControlByUser.dataNodes.indexOf(node) - 1;

    for (let i = startIndex; i >= 0; i--) {
      const currentNode = this.treeControlByUser.dataNodes[i];

      if (this.getLevel(currentNode) < currentLevel) {
        return currentNode;
      }
    }
    return null;
  }

  private transformerByWeek = (node: TimelogByWeekListNode, level: number) => {
    return {
      expandable: !!node.userData && node.userData.length > 0,
      userData: node.userData,
      userId: node.userId,
      fullName: node.fullName,
      weekName: node.weekName,
      userType: node.userType,
      totalHours: node.totalHours,
      totalBillableHours: node.totalBillableHours,
      totalNonBillableHours: node.totalNonBillableHours,
      totalAmount: node.totalAmount,
      totalCost: node.totalCost,
      weekStartDate: node.weekStartDate,
      weekEndDate: node.weekEndDate,
      isSelected: node.isSelected,
      level,
    };
  };

  treeControlByWeek = new FlatTreeControl<TimelogByWeekListFlatNode>(
    (node) => node.level,
    (node) => node.expandable
  );

  // tslint:disable-next-line:member-ordering
  treeFlattenerByWeek = new MatTreeFlattener(
    this.transformerByWeek,
    (node) => node.level,
    (node) => node.expandable,
    (node) => node.userData
  );

  // tslint:disable-next-line:member-ordering
  timelogByWeekDataSource = new MatTreeFlatDataSource(
    this.treeControlByWeek,
    this.treeFlattenerByWeek
  );

  getLevelByWeek = (node: TimelogByWeekListFlatNode) => node.level;

  getByWeekParentNode(
    node: TimelogByWeekListFlatNode
  ): TimelogByWeekListFlatNode | null {
    const currentLevel = this.getLevelByWeek(node);

    if (currentLevel < 1) {
      return null;
    }

    const startIndex = this.treeControlByWeek.dataNodes.indexOf(node) - 1;

    for (let i = startIndex; i >= 0; i--) {
      const currentNode = this.treeControlByWeek.dataNodes[i];

      if (this.getLevelByWeek(currentNode) < currentLevel) {
        return currentNode;
      }
    }
    return null;
  }

  getTimeLogByWeek(): void {
    this.store
      .dispatch(new GetTimelogByWeek(this.getParams()))
      .subscribe((res) => {
        this.timelogByWeekDataSource.data = res.time.jobTimelogsByWeek;
      });
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
  }

  toggleAllClick(): void {
    this.toggleAll = !this.toggleAll;
    if (this.toggleAll) {
      this.treeControlByUser.expandAll();
      this.treeControlByWeek.expandAll();
    } else {
      this.treeControlByUser.collapseAll();
      this.treeControlByWeek.collapseAll();
    }
  }

  onUserSelectionChange(): void {
    this.getList();
  }

  onTypeChange(val): void {
    this.getList();
  }

  dataSubmit(element?: any): void {
    this.timelogData = [];
    if (!this.showOverview) {
      // By user grid
      if (this.selectedTypeId === TimelogTypeList.ByUser) {
        this.getDataFromByUserGrid(element);
      } else {
        // By week grid
        this.getDataFromByWeekGrid(element);
      }
    } else {
      // when perform actions from timelog overview
      const obj = {
        userId: this.timelogOverviewDetails.timelogData.userId,
        startDate: this.datepipe
          .transform(
            this.timelogOverviewDetails.timesheetForm.controls.start.value,
            'yyyy-MM-dd'
          )
          ?.toString(),
        endDate: this.datepipe
          .transform(
            this.timelogOverviewDetails.timesheetForm.controls.end.value,
            'yyyy-MM-dd'
          )
          ?.toString(),
      };
      this.timelogData.push(obj);
    }
  }

  getDataFromByUserGrid(element): void {
    if (element === undefined) {
      if (this.treeControlByUser.dataNodes.some((x) => x.isSelected)) {
        // when records selected using grid checkbox
        this.treeControlByUser.dataNodes.forEach((x) => {
          if (!x.expandable && x.isSelected) {
            const obj = {
              userId: x.userId,
              startDate: this.datepipe
                .transform(x.weekStartDate, 'yyyy-MM-dd')
                ?.toString(),
              endDate: this.datepipe
                .transform(x.weekEndDate, 'yyyy-MM-dd')
                ?.toString(),
            };
            this.timelogData.push(obj);
          }
        });
      } else {
        // when no record selected from grid checkbox and perform bulk action
        const obj = {
          userId: this.defaultGuid,
          startDate: this.datepipe
            .transform(this.timesheetForm.controls.start.value, 'yyyy-MM-dd')
            ?.toString(),
          endDate: this.datepipe
            .transform(this.timesheetForm.controls.end.value, 'yyyy-MM-dd')
            ?.toString(),
        };
        this.timelogData.push(obj);
      }
    } else {
      if (element.fullName) {
        // when clicked on parent row action
        element.weekData.forEach((x) => {
          const obj = {
            userId: x.userId,
            startDate: this.datepipe
              .transform(x.weekStartDate, 'yyyy-MM-dd')
              ?.toString(),
            endDate: this.datepipe
              .transform(x.weekEndDate, 'yyyy-MM-dd')
              ?.toString(),
          };
          this.timelogData.push(obj);
        });
      } else if (element.weekName) {
        // when clicked on child row action
        const obj = {
          userId: element.userId,
          startDate: this.datepipe
            .transform(element.weekStartDate, 'yyyy-MM-dd')
            ?.toString(),
          endDate: this.datepipe
            .transform(element.weekEndDate, 'yyyy-MM-dd')
            ?.toString(),
        };
        this.timelogData.push(obj);
      }
    }
  }

  getDataFromByWeekGrid(element): void {
    if (element === undefined) {
      if (this.treeControlByWeek.dataNodes.some((x) => x.isSelected)) {
        // when records selected using grid checkbox
        this.treeControlByWeek.dataNodes.forEach((x) => {
          if (!x.expandable && x.isSelected) {
            const obj = {
              userId: x.userId,
              startDate: this.datepipe
                .transform(x.weekStartDate, 'yyyy-MM-dd')
                ?.toString(),
              endDate: this.datepipe
                .transform(x.weekEndDate, 'yyyy-MM-dd')
                ?.toString(),
            };
            this.timelogData.push(obj);
          }
        });
      } else {
        // when no record selected from grid checkbox and perform bulk action
        const obj = {
          userId: this.defaultGuid,
          startDate: this.datepipe
            .transform(this.timesheetForm.controls.start.value, 'yyyy-MM-dd')
            ?.toString(),
          endDate: this.datepipe
            .transform(this.timesheetForm.controls.end.value, 'yyyy-MM-dd')
            ?.toString(),
        };
        this.timelogData.push(obj);
      }
    } else {
      if (element.weekName) {
        // when clicked on parent row action
        element.userData.forEach((x) => {
          const obj = {
            userId: x.userId,
            startDate: this.datepipe
              .transform(x.weekStartDate, 'yyyy-MM-dd')
              ?.toString(),
            endDate: this.datepipe
              .transform(x.weekEndDate, 'yyyy-MM-dd')
              ?.toString(),
          };
          this.timelogData.push(obj);
        });
      } else if (element.fullName) {
        // when clicked on child row action
        const obj = {
          userId: element.userId,
          startDate: this.datepipe
            .transform(element.weekStartDate, 'yyyy-MM-dd')
            ?.toString(),
          endDate: this.datepipe
            .transform(element.weekEndDate, 'yyyy-MM-dd')
            ?.toString(),
        };
        this.timelogData.push(obj);
      }
    }
  }

  onSubmitClick(element?: any): void {
    this.dataSubmit(element);
    if (this.timelogByUserDataSource.data.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            listOfData: this.timelogData,
            type: TimeModuleSelectedTab.unsubmitted,
            moduleName: ModuleName.Time,
            headerText: NotificationHeader.submitForApprovalConfirmation,
            totalNumberOfRecordSelected: this.timelogData.length,
            detailText: NotificationDetails.submitTimesheetDetailText,
            status: ActionType.Submit,
            isResubmitted: false,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.showOverview = false;
            this.deSelectAll();
            this.getList();
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  onEmailClick(element?: any): void {
    this.dataSubmit(element);
    if (this.timelogByUserDataSource.data.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            listOfData: this.timelogData,
            type: TimeModuleSelectedTab.unsubmitted,
            moduleName: ModuleName.Time,
            headerText: NotificationHeader.sendReminder,
            // totalNumberOfRecordSelected: this.timelogData.length,
            // detailText: NotificationDetails.submitTimesheetDetailText,
            status: ActionType.Reminder,
            noteHeader: TimeNoteDetailText.note,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.showOverview = false;
            this.deSelectAll();
            this.getList();
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  onApproveClick(element?: any): void {
    this.dataSubmit(element);
    if (this.timelogByUserDataSource.data.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            listOfData: this.timelogData,
            type: TimeModuleSelectedTab.pendingApproval,
            moduleName: ModuleName.Time,
            headerText: NotificationHeader.approvalConfirmation,
            totalNumberOfRecordSelected: this.timelogData.length,
            detailText: NotificationDetails.approveTimesheet,
            status: ActionType.Approve,
            isResubmitted: false,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.showOverview = false;
            this.deSelectAll();
            this.getList();
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  onRejectClick(element?: any): void {
    this.dataSubmit(element);
    if (this.timelogByUserDataSource.data.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            listOfData: this.timelogData,
            type: TimeModuleSelectedTab.pendingApproval,
            moduleName: ModuleName.Time,
            headerText: NotificationHeader.rejectionConfirmation,
            status: ActionType.Reject,
            noteHeader: TimeNoteDetailText.sendRejectionNoteToUser,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.showOverview = false;
            this.deSelectAll();
            this.getList();
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  onSendNoteClick(element?: any): void {
    this.dataSubmit(element);
    if (this.timelogByUserDataSource.data.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            listOfData: this.timelogData,
            type: TimeModuleSelectedTab.pendingApproval,
            moduleName: ModuleName.Time,
            headerText: NotificationHeader.sendNote,
            status: ActionType.Email,
            noteHeader: TimeNoteDetailText.note,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.showOverview = false;
            this.deSelectAll();
            this.getList();
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  onWithdrawApproval(element?: any): void {
    this.dataSubmit(element);
    if (this.timelogByUserDataSource.data.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            listOfData: this.timelogData,
            type: TimeModuleSelectedTab.withdrawApproval,
            moduleName: ModuleName.Time,
            headerText: NotificationHeader.withdrawApproval,
            status: ActionType.WithdrawApproval,
            noteHeader: TimeNoteDetailText.note,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.showOverview = false;
            this.deSelectAll();
            this.getList();
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  onWithdrawRejection(element?: any): void {
    this.dataSubmit(element);
    if (this.timelogByUserDataSource.data.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            moduleId: this.moduleId,
            listOfData: this.timelogData,
            type: TimeModuleSelectedTab.withdrawRejected,
            moduleName: ModuleName.Time,
            headerText: NotificationHeader.withdrawRejection,
            status: ActionType.WithdrawRejection,
            noteHeader: TimeNoteDetailText.note,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.showOverview = false;
            this.deSelectAll();
            this.getList();
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  getActionType(actionType: any, data: any): void {
    if (actionType === ActionType.Submit) {
      this.onSubmitClick(data);
    }

    if (actionType === ActionType.Reminder) {
      this.onEmailClick(data);
    }

    if (actionType === ActionType.Approve) {
      this.onApproveClick(data);
    }

    if (actionType === ActionType.Reject) {
      this.onRejectClick(data);
    }

    if (actionType === ActionType.Email) {
      this.onSendNoteClick(data);
    }

    if (actionType === ActionType.WithdrawApproval) {
      this.onWithdrawApproval(data);
    }

    if (actionType === ActionType.WithdrawRejection) {
      this.onWithdrawRejection(data);
    }
  }

  deSelectAll(): void {
    if (this.selectedTypeId === TimelogTypeList.ByUser) {
      this.treeControlByUser.dataNodes.forEach((x) => (x.isSelected = false));
    } else {
      this.treeControlByWeek.dataNodes.forEach((x) => (x.isSelected = false));
    }
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
  }

  showFooter(): void {
    this.getSelectedIds();
    this.totalSelectedRecords = this.ids.length;
  }

  getSelectedIds(element?: any): void {
    this.ids = [];

    switch (this.selectedTypeId) {
      case TimelogTypeList.ByUser:
        if (element === undefined) {
          this.treeControlByUser.dataNodes.forEach((x) => {
            if (!x.expandable && x.isSelected) {
              this.ids.push(x.userId);
            }
          });
        }
        break;

      case TimelogTypeList.ByWeek:
        if (element === undefined) {
          this.treeControlByWeek.dataNodes.forEach((x) => {
            if (!x.expandable && x.isSelected) {
              this.ids.push(x.userId);
            }
          });
        }
        break;

      default:
        break;
    }
  }

  selectAll(event: any): void {
    if (this.selectedTypeId === TimelogTypeList.ByUser) {
      this.treeControlByUser.dataNodes.forEach(
        (x) => (x.isSelected = event.checked)
      );
    } else {
      this.treeControlByWeek.dataNodes.forEach(
        (x) => (x.isSelected = event.checked)
      );
    }

    this.showFooter();
  }

  onCheckBoxSelected(element: any): void {
    if (this.selectedTypeId === TimelogTypeList.ByUser) {
      this.onByUserCheckboxSelection(element);
    } else {
      this.onByWeekCheckboxSelection(element);
    }

    this.showFooter();
  }

  onByUserCheckboxSelection(element): void {
    const parent: TimelogByUserListFlatNode | null =
      this.getByUserParentNode(element);
    if (!element.weekName) {
      const descendants = this.treeControlByUser.getDescendants(element);
      descendants.forEach((ele) => {
        ele.isSelected = element.isSelected;
      });
    }
    if (!element.isSelected) {
      if (parent) {
        parent.isSelected = false;
      }
    }
    if (parent && element.isSelected) {
      let setSelected = true;
      const descendants = this.treeControlByUser.getDescendants(parent);
      descendants.forEach((ele) => {
        if (!ele.isSelected) {
          setSelected = false;
        }
      });
      parent.isSelected = setSelected;
    }
    this.isAllSelected = this.treeControlByUser.dataNodes.every(
      (item: any) => item.isSelected === true
    );
  }

  onByWeekCheckboxSelection(element): void {
    const parent: TimelogByWeekListFlatNode | null =
      this.getByWeekParentNode(element);
    if (!element.fullName) {
      const descendants = this.treeControlByWeek.getDescendants(element);
      descendants.forEach((ele) => {
        ele.isSelected = element.isSelected;
      });
    }
    if (!element.isSelected) {
      if (parent) {
        parent.isSelected = false;
      }
    }
    if (parent && element.isSelected) {
      let setSelected = true;
      const descendants = this.treeControlByWeek.getDescendants(parent);
      descendants.forEach((ele) => {
        if (!ele.isSelected) {
          setSelected = false;
        }
      });
      parent.isSelected = setSelected;
    }
    this.isAllSelected = this.treeControlByWeek.dataNodes.every(
      (item: any) => item.isSelected === true
    );
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  getSelectedDates(element?: any): void {
    this.selectedStartDate = '';
    this.selectedEndDate = '';
    if (this.selectedTypeId === TimelogTypeList.ByUser) {
      if (element === undefined) {
        this.selectedStartDate = this.timesheetForm.controls.start.value;
        this.selectedEndDate = this.timesheetForm.controls.end.value;
      } else {
        if (element.weekName) {
          this.selectedStartDate = element.weekStartDate;
          this.selectedEndDate = element.weekEndDate;
        } else if (element.fullName) {
          this.selectedStartDate = this.timesheetForm.controls.start.value;
          this.selectedEndDate = this.timesheetForm.controls.end.value;
        }
      }
    } else {
      if (element === undefined) {
        this.selectedStartDate = this.timesheetForm.controls.start.value;
        this.selectedEndDate = this.timesheetForm.controls.end.value;
      } else {
        this.selectedStartDate = element.weekStartDate;
        this.selectedEndDate = element.weekEndDate;
      }
    }
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  export(format: number, isPrint: boolean): void {
    this.getSelectedIds();

    if (this.timelogByUserDataSource.data.length > 0) {
      this.spinner.show();
      const exportParams: JobTimelogParams = {
        startDate: this.datepipe
          .transform(this.timesheetForm.controls.start.value, 'yyyy-MM-dd')
          ?.toString(),
        endDate: this.datepipe
          .transform(this.timesheetForm.controls.end.value, 'yyyy-MM-dd')
          ?.toString(),
        status: +this.selectedStatus,
        userIds: this.ids,
        search: this.listParameters.search,
        sortBy: this.listParameters.sortBy,
        sortOrder: this.listParameters.sortOrder,
        format,
        isPrint,
        groupBy:
          this.selectedTypeId === TimelogTypeList.ByUser
            ? TimelogTypeList[0]
            : TimelogTypeList[1],
      };

      this.store.dispatch(new ExportTimelog(exportParams)).subscribe(
        () => {
          this.spinner.hide();
          this.cancelSelectionClick();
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

  printClick(): void {
    this.export(ExportType.PDF, true);
    this.cancelSelectionClick();
  }
}
