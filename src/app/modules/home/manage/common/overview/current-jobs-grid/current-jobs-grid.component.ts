import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { DatePipe } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import {
  CommonNotificationText,
  DataType,
  FeeType,
  JobStatusModel,
  Modules,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  GlobalComponent,
  JobFilterTypes,
  JobQueryParams,
  MainListParameters,
} from '@app/core/models';
import { CommonService } from '@app/core/services';
import { TimeState } from '@app/core/store';
import {
  GetJobDetailList,
  GetJobSubTaskDetailList,
  GetJobSubTaskUserDetailList,
} from '@app/core/store/job';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-current-jobs-grid',
  templateUrl: './current-jobs-grid.component.html',
  styleUrls: ['./current-jobs-grid.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition(
        'expanded <=> collapsed',
        animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')
      ),
    ]),
  ],
})
export class CurrentJobsGridComponent {
  listParameters: MainListParameters = new MainListParameters();
  jobList: any[] = [];
  jobSubtaskList: any[] = [];
  jobSubtaskUserList: any[] = [];
  displayedJobColumns: any[] = [];
  displayedSubtaskColumns: any[] = [];
  displayedSubtaskUserColumns: any[] = [];
  displayedJobColumnNames: any[] = [];
  displayedSubtaskColumnNames: any[] = [];
  displayedSubtaskUserColumnNames: any[] = [];
  dataType = DataType;
  currentJobRowSelected: any;
  currentSubtaskRowSelected: any;
  jobId = Guid.EMPTY as unknown as Guid;
  clientId = Guid.EMPTY as unknown as Guid;
  taskId = Guid.EMPTY as unknown as Guid;
  subTaskId = Guid.EMPTY as unknown as Guid;
  userId = Guid.EMPTY as unknown as Guid;
  dataSource = new MatTableDataSource();
  commonNotificationText = CommonNotificationText;
  noDataFound = false;
  noSubtaskDataFound = false;
  noUserDataFound = false;
  columnList: any[] = [];
  ids?: Array<Guid>;
  totalSelectedRecords = 0;
  currentUserId = this.globalComponent.getLoggedInUserId();
  defaultGuid = Guid.EMPTY as unknown as Guid;

  @ViewChild(MatSort) sort: MatSort;

  showColumn = false;

  filterTypes = JobFilterTypes;
  filter = 1;
  startDate = new FormControl();
  endDate = new FormControl();
  start: string = '';
  end: string = '';
  calendarForm: FormGroup;
  showCalendar = false;
  @Input()
  moduleId: number;
  expandedJobElement = null;
  expandedSubtaskElement = null;
  currentJobSubscription: Subscription;
  feeType = FeeType;
  jobStatusModel = JobStatusModel;
  taskIds: Guid[] = [];

  isTimerRunning: boolean = false;
  runningTimerData: any;

  @Input() monthOfYear: number;
  @Input() triggerReload: any;
  @Input() clientOrTaskId: any;

  constructor(
    public dialog: MatDialog,
    private formBuilder: FormBuilder,
    private store: Store,
    private datepipe: DatePipe,
    private spinner: NgxSpinnerService,
    private globalComponent: GlobalComponent,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.taskIds = [];
    switch (this.moduleId) {
      case Modules.Clients:
        this.clientId = this.clientOrTaskId;
        break;

      case Modules.Tasks:
        this.taskId = this.clientOrTaskId;
        this.taskIds.push(this.taskId);
        break;

      default:
        break;
    }

    this.listParameters.filter = 0;
    this.setForm();
    this.currentJobSubscription = this.triggerReload.subscribe((res) => {
      if (res) {
        this.monthOfYear = res;
        this.getJobDetailList();
      }
    });
  }

  ngOnDestroy(): void {
    this.currentJobSubscription?.unsubscribe();
  }

  setForm(): void {
    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
  }

  getParams() {
    const queryParams: JobQueryParams = {
      jobId: this.jobId,
      taskIds: this.taskIds,
      clientId: this.clientId,
      subTaskId: this.subTaskId,
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      filter: this.listParameters.filter,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      dateFilter: 5,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
      monthNumber: this.monthOfYear,
    };

    return queryParams;
  }

  getJobDetailList(): void {
    this.store
      .dispatch(new GetJobDetailList(this.getParams()))
      .subscribe((res) => {
        const result = {
          data: res.job.jobList.resultSet.data,
          columns: res.job.jobList.resultSet.columns,
        };

        this.jobList = [];
        let columnName = '';
        switch (this.moduleId) {
          case Modules.Clients:
            columnName = 'Client';
            break;

          case Modules.Tasks:
            columnName = 'Task';
            break;

          case Modules.Users:
            columnName = 'Users';
            break;

          default:
            break;
        }

        result.data.forEach((ele, j) => {
          let data: any[] = [];
          result.columns.forEach((element, i) => {
            if (i === 0) {
              data.push(ele[i]);
            }
            if (element.isSelected) {
              data.push(ele[i + 1]);
            }
          });
          this.jobList.push(data);
        });

        this.noDataFound = this.jobList.length > 0 ? false : true;
        this.columnList = [];
        result.columns.forEach((element) => {
          this.columnList.push(element);
        });
        this.displayedJobColumns = [];
        this.displayedJobColumns.push({
          id: 0,
          isDisabled: false,
          isSelected: true,
          optionId: 0,
          primaryName: '',
          secondaryName: '',
          settingName: 'ID',
          settingTypeId: 0,
          settingValue: '',
        });
        result.columns.forEach((element) => {
          if (element.isSelected && element.settingName !== columnName) {
            this.displayedJobColumns.push(element);
          }
        });

        this.displayedJobColumnNames = this.displayedJobColumns.map(
          (x) => x.settingName
        );
      });
  }

  expandCollapseJob(element): void {
    this.jobId = element[0];
    this.expandedJobElement =
      this.expandedJobElement === element ? null : element;
    this.getJobSubTaskDetailListByJobId();
  }

  getJobSubTaskDetailListByJobId(): void {
    this.spinner.show();
    this.store
      .dispatch(new GetJobSubTaskDetailList(this.getParams()))
      .subscribe((res) => {
        this.jobSubtaskList = res.job.jobSubtaskDetailList.resultSet.data;

        this.dataSource.data = this.jobSubtaskList;

        this.noSubtaskDataFound = this.jobSubtaskList.length > 0 ? false : true;

        this.displayedSubtaskColumns = [];
        this.displayedSubtaskColumns.push({
          name: 'id',
        });
        res.job.jobSubtaskDetailList.resultSet.columns.forEach((element) => {
          this.displayedSubtaskColumns.push(element);
        });

        this.displayedSubtaskColumnNames = this.displayedSubtaskColumns.map(
          (x) => x.name
        );
      });
  }

  expandCollapseSubtask(element): void {
    this.subTaskId = element[0];
    this.expandedSubtaskElement =
      this.expandedSubtaskElement === element ? null : element;
    this.getJobSubTaskUserDetailListByJobId();
  }

  getJobSubTaskUserDetailListByJobId(): void {
    this.spinner.show();
    this.store
      .dispatch(new GetJobSubTaskUserDetailList(this.getParams()))
      .subscribe((res) => {
        this.jobSubtaskUserList =
          res.job.jobSubtaskUserDetailList.resultSet.data;

        this.dataSource.data = this.jobSubtaskUserList;

        this.noUserDataFound =
          this.jobSubtaskUserList.length > 0 ? false : true;

        this.displayedSubtaskUserColumns = [];
        res.job.jobSubtaskUserDetailList.resultSet.columns.forEach(
          (element) => {
            this.displayedSubtaskUserColumns.push(element);
          }
        );

        this.displayedSubtaskUserColumnNames =
          this.displayedSubtaskUserColumns.map((x) => x.name);
      });
  }

  onUserSelectionChange(val: any): void {
    this.getJobDetailList();
  }

  onStatusSelectionChange(val: any): void {
    this.listParameters.filter = +val;
    this.getJobDetailList();
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getJobDetailList();
  }

  toggleList(): void {
    this.showColumn = !this.showColumn;
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.getJobDetailList();
  }

  onJobEdit(data?: any): void {
    if (!this.checkRunningTimerData(data)) {
      this.commonService.onEditRouting(Modules.Jobs, data[0]);
    }
  }

  checkRunningTimerData(data?: any) {
    this.checkTimerRunning();
    let isDataMatch = false;
    if (this.isTimerRunning) {
      if (data) {
        // action on row
        if (data[0] === this.runningTimerData?.jobId) {
          // timer running and match job
          isDataMatch = true;
        }
      }
    }
    if (isDataMatch) {
      this.commonService.onFailure(
        NotificationTextMessage.restrictJobActionOnRunningTimer
      );
    }
    return isDataMatch;
  }

  checkTimerRunning(): void {
    this.isTimerRunning =
      this.store.selectSnapshot(TimeState.isTimerRunning) ?? false;
    if (this.isTimerRunning) {
      this.runningTimerData = this.store.selectSnapshot(
        TimeState.runningTimerData
      );
    } else {
      this.runningTimerData = {};
    }
  }
}
