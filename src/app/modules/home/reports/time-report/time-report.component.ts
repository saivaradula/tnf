import { FlatTreeControl } from '@angular/cdk/tree';
import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Injector,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatSort } from '@angular/material/sort';
import {
  MatTreeFlatDataSource,
  MatTreeFlattener,
} from '@angular/material/tree';
import {
  ExportType,
  FeeType,
  GroupByReport,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  FilterTypes,
  GlobalComponent,
  MainListParameters,
  ReportExportParams,
  TimeReportParameters,
  TimeReportSummaryModel,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  ExportTimeReport,
  GetBusinessInvoice,
  GetStartWeekAndEndWeek,
  TimeReportList,
  SettingsState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { CookieService } from 'ngx-cookie-service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';

interface TimeReportNode {
  clientId: string;
  jobId: string;
  subtask: string;
  isBillable: boolean;
  user: string;
  hours?: string;
  clientName?: string;
  jobName?: string;
  taskId: string;
  taskName?: string;
  userId?: string;
  userName?: string;
  date?: string;
  jobCode?: string;
  subTaskName?: string;
  isSelected?: boolean;
  totalItemCount: number;
  feeTypeId: number;
  amount: number;
  cost: number;
  profitAmount: number;
  data?: TimeReportNode[];
  billingStatus?: string;
}

interface TimeReportFlatNode {
  expandable: boolean;
  clientId: string;
  jobId: string;
  subtask: string;
  isBillable: boolean;
  user: string;
  hours: string;
  clientName: string;
  jobName: string;
  taskId: string;
  taskName: string;
  userId: string;
  userName: string;
  date: string;
  jobCode: string;
  subTaskName: string;
  isSelected: boolean;
  totalItemCount: number;
  feeTypeId: number;
  level: number;
  amount: number;
  cost: number;
  profitAmount: number;
  billingStatus: string;
}

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-time-report',
  templateUrl: './time-report.component.html',
  styleUrls: ['./time-report.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class TimeReportComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = [
    'client',
    'jobId',
    'task',
    'user',
    'hours',
    'amount',
    'cost',
    'profitAmount',
  ];
  @ViewChild(MatSort) sort: MatSort;
  private transformer = (node: TimeReportNode, level: number) => {
    return {
      expandable: !!node.data && node.data.length > 0,
      clientId: node.clientId,
      jobId: node.jobId,
      subtask: node.subtask,
      isBillable: node.isBillable,
      user: node.user,
      hours: node.hours,
      clientName: node.clientName,
      jobName: node.jobName,
      taskId: node.taskId,
      taskName: node.taskName,
      userId: node.userId,
      userName: node.userName,
      date: node.date,
      jobCode: node.jobCode,
      subTaskName: node.subTaskName,
      isSelected: node.isSelected,
      totalItemCount: node.totalItemCount,
      feeTypeId: node.feeTypeId,
      level: level,
      amount: node.amount,
      cost: node.cost,
      profitAmount: node.profitAmount,
      billingStatus: node.billingStatus ? node.billingStatus : "_",
    };
  };

  treeControl = new FlatTreeControl<TimeReportFlatNode>(
    (node) => node.level,
    (node) => node.expandable
  );

  treeFlattener = new MatTreeFlattener(
    this.transformer,
    (node) => node.level,
    (node) => node.expandable,
    (node) => node.data
  );

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);
  hasChild = (_: number, node: TimeReportFlatNode) => node.expandable;

  module = Modules;
  startDate = new FormControl({ value: new Date(), disabled: true });
  endDate = new FormControl({ value: new Date(), disabled: true });
  calendarForm: FormGroup;
  showCalendar = false;
  filter = 1;
  start: string = '';
  end: string = '';
  pageSize: number;
  pageNumber = 1;
  listParameters: MainListParameters = new MainListParameters();
  isAllSelected: boolean;
  selectedClientIds: Guid[] = [];
  selectedJobIds: Guid[] = [];
  selectedTaskIds: Guid[] = [];
  selectedUserIds: Guid[] = [];
  selectedDates: string[] = [];
  reportParameters: TimeReportParameters;
  selectedGroupBy: number = 1;
  columnName: string = 'Client';
  selectedGroupByOption: string = 'Client';
  groupByReport = GroupByReport;
  filterData: any;
  selectedClientName: string[] = [];
  selectedTaskName: string[] = [];
  selectedJobName: string[] = [];
  selectedUserName: string[] = [];
  filterTypes = FilterTypes;
  isFilterDetailShow: boolean = false;
  reportIds: Array<Guid>;
  exportType = ExportType;
  totalRecord = 0;
  showPaginator = true;
  groupById = '1';
  filterSelectionId = 1;
  toggleAll = false;
  statusFilter = '-1';
  billingFilter = -1;
  defaultGuid = Guid.EMPTY as unknown as Guid;
  isRegularUser = this.globalComponent.isRegularUser();
  isAdministrativeFieldVisible =
    this.cookieService.get('isAdministrativeFieldVisible') === 'true';
  timeReportSummary: TimeReportSummaryModel;
  feeType = FeeType;
  invoiceRateSource:any;
  spinner: NgxSpinnerService;

  @Output()
  readonly triggerClearAllFilter = new EventEmitter<any>();

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    public datepipe: DatePipe,
    public store: Store,
    public formBuilder: FormBuilder,
    private commonService: CommonService,
    private notifier: NotificationService,
    private globalComponent: GlobalComponent,
    public cookieService: CookieService,
    private injector: Injector
  ) {
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
  }

  ngOnInit(): void {
    this.setForm();
    this.setDisplayedColumns();
    this.getTimeReport();
    this.getBusinessInvoice(),

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.getTimeReport();
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  onStatusSelectionChange(): void {
    this.getTimeReport();
    this.listParameters.pageNumber = 1;
  }

  toggleAllClick(): void {
    this.toggleAll = !this.toggleAll;
    if (this.toggleAll) {
      this.treeControl.collapseAll();
    } else {
      this.treeControl.expandAll();
    }
  }

  getBillingStatusTooltip(status: string): string {
    switch (status?.toLowerCase()) {
      case 'billed':
        return 'Invoice Reference';
      case 'unbilled':
        return 'Pending to be invoiced';
      default:
        return '';
    }
  }

  selectAll(event: any): void {
    this.treeControl.dataNodes.forEach((x) => (x.isSelected = event.checked));
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    const descendants = this.treeControl.getDescendants(element);
    descendants.forEach((ele) => {
      ele.isSelected = element.isSelected;
    });

    this.isAllSelected = this.treeControl.dataNodes.every(
      (item: any) => item.isSelected === true
    );
  }

  selectedIds(): void {
    this.reportIds = [];
    this.selectedDates = [];
    this.treeControl.dataNodes.forEach((x) => {
      if (x.isSelected && x.level === 0) {
        switch (true) {
          case x.clientId !== undefined:
            this.reportIds.push(
              this.commonService.convertStringToGuid(x.clientId)
            );
            break;

          case x.taskId !== undefined:
            this.reportIds.push(
              this.commonService.convertStringToGuid(x.taskId)
            );
            break;

          case x.jobId !== undefined:
            this.reportIds.push(
              this.commonService.convertStringToGuid(x.jobId)
            );
            break;

          case x.userId !== undefined:
            this.reportIds.push(
              this.commonService.convertStringToGuid(x.userId)
            );
            break;

          case x.date !== undefined:
            this.selectedDates.push(x.date);
            break;
        }
      }
    });
  }

  export(format: number, isPrint: boolean): void {
    this.selectedIds();

    if (this.dataSource.data.length > 0) {
      this.spinner.show();
      const exportParams: ReportExportParams = {
        format,
        isPrint,
        universalIds: this.reportIds,
        startDate:
          this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
        endDate:
          this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
        filter: this.filter ?? 1,
        sortBy: this.listParameters.sortBy,
        sortOrder: this.listParameters.sortOrder,
        search: this.listParameters.search,
        clientIds: this.selectedClientIds,
        jobIds: this.selectedJobIds,
        taskIds: this.selectedTaskIds,
        userIds: this.selectedUserIds,
        dates: this.selectedDates,
        groupBy: this.selectedGroupBy,
        billingFilter : this.billingFilter,
      };

      this.store.dispatch(new ExportTimeReport(exportParams)).subscribe(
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

  clearAllFilter(): void {
    this.initDataVar();
    if (this.filterData) {
      this.filterData.selectedClientItems = [];
      this.filterData.selectedTaskItems = [];
      this.filterData.selectedUserItems = [];
      this.filterData.selectedJobItems = [];
      this.billingFilter = -1;
    }
    this.triggerClearAllFilter.emit();
    this.getTimeReport();
    this.isFilterDetailShow = false;
  }

  filterDetailShowHide(): void {
    this.isFilterDetailShow = !this.isFilterDetailShow;
  }

  initDataVar(): void {
    this.selectedClientIds = [];
    this.selectedTaskIds = [];
    this.selectedUserIds = [];
    this.selectedJobIds = [];
    this.selectedClientName = [];
    this.selectedTaskName = [];
    this.selectedUserName = [];
    this.selectedJobName = [];
  }

  filterApply(filterData: any): void {
    this.filterData = filterData;

    this.initDataVar();

    this.filterData.selectedClientItems?.forEach((element) => {
      this.selectedClientName.push(element.name);
      this.selectedClientIds.push(element.universalId);
    });
    this.filterData.selectedTaskItems?.forEach((element) => {
      this.selectedTaskName.push(element.name);
      this.selectedTaskIds.push(element.universalId);
    });
    this.filterData.selectedUserItems?.forEach((element) => {
      this.selectedUserName.push(element.name);
      this.selectedUserIds.push(element.universalId);
    });
    this.filterData.selectedJobItems?.forEach((element) => {
      this.selectedJobName.push(element.name);
      this.selectedJobIds.push(element.universalId);
    });
    this.isFilterDetailShow = filterData.isDetailShow;
    this.billingFilter = filterData.billingStatus;
    this.getTimeReport();
  }

  onGroupSelectionChange(groupBy: any): void {
    this.selectedGroupBy = +groupBy;
    this.listParameters.sortBy = '';
    this.listParameters.sortOrder = true;
    this.changeColumn(this.selectedGroupBy);
    this.getTimeReport();
  }

  changeColumn(groupBy: number): void {
    if (groupBy === GroupByReport.ByClient) {
      this.columnName = 'Client';
      this.selectedGroupByOption = 'Client';
      this.displayedColumns = [
        'client',
        'jobId',
        'task',
        'user',
        'hours',
        'amount',
        'cost',
        'profitAmount',
      ];
    }

    if (groupBy === GroupByReport.ByJob) {
      this.columnName = 'JOB ID - Client - Task';
      this.selectedGroupByOption = 'Job';
      this.displayedColumns = [
        'client',
        'subtask',
        'isBillable',
        'user',
        'hours',
        'amount',
        'cost',
        'profitAmount',
      ];
    }

    if (groupBy === GroupByReport.ByTask) {
      this.columnName = 'Task';
      this.selectedGroupByOption = 'Task';
      this.displayedColumns = [
        'client',
        'jobId',
        'task',
        'user',
        'hours',
        'amount',
        'cost',
        'profitAmount',
      ];
    }

    if (groupBy === GroupByReport.ByUser) {
      this.columnName = 'User';
      this.selectedGroupByOption = 'User';
      this.displayedColumns = [
        'client',
        'jobId',
        'task',
        'user',
        'hours',
        'amount',
        'cost',
        'profitAmount',
      ];
    }

    if (groupBy === GroupByReport.ByDate) {
      this.columnName = 'Date';
      this.selectedGroupByOption = 'Date';
      this.displayedColumns = [
        'client',
        'jobId',
        'task',
        'user',
        'hours',
        'amount',
        'cost',
        'profitAmount',
      ];
    }

    if (this.invoiceRateSource === 2) {
      this.displayedColumns.push('billingStatus');
    }

    this.setDisplayedColumns();
  }

  getParameter(): any {
    this.spinner.show();

    this.reportParameters = {
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
      filter: this.filter ?? 1,
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      clientIds: this.selectedClientIds,
      jobIds: this.selectedJobIds,
      taskIds: this.selectedTaskIds,
      userIds: this.selectedUserIds,
      groupBy: this.selectedGroupBy,
      status: +this.statusFilter,
      billingFilter : this.billingFilter ?? -1,
    };
    return this.reportParameters;
  }

  getTimeReport(): void {
    this.store
      .dispatch(new TimeReportList(this.getParameter()))
      .pipe(
        tap((res) => {
          this.isAllSelected = false;
          if (res.report.timeReport) {
            this.timeReportSummary = res.report.timeReport;
            this.dataSource.data = res.report.timeReport?.data
              ? res.report.timeReport?.data
              : [];
            if (this.dataSource.data.length > 0) {
              this.totalRecord = this.dataSource.data[0].totalItemCount;
            } else {
              this.totalRecord = 0;
            }
          } else {
            this.totalRecord = 0;
          }
          this.treeControl.collapseAll();
          this.toggleAll = true;
        })
      )
      .subscribe();
  }

    getBusinessInvoice(): void {
      this.store.dispatch(new GetBusinessInvoice()).subscribe(() => {
        const invoiceSettings = this.store.selectSnapshot(SettingsState.getBusinessInvoice);
        this.invoiceRateSource = invoiceSettings?.invoiceRateSource;

        if (this.invoiceRateSource == 2) {
          this.displayedColumns.push('billingStatus');
        }
        
      });
    }

  onSelectionChange(val: any): void {
    this.filter = +val;
    if (this.filter === 9) {
      this.showCalendar = true;
      this.getStartWeekAndEndWeek();
    } else {
      this.showCalendar = false;
      this.dataChangeFromHeader();
    }
  }

  setForm(): void {
    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
  }

  getStartWeekAndEndWeek(): void {
    this.store.dispatch(new GetStartWeekAndEndWeek()).subscribe((res) => {
      this.startDate.setValue(
        res.setting.startWeekAndEndWeek.startDate ?? null
      );
      this.endDate.setValue(res.setting.startWeekAndEndWeek.endDate ?? null);

      this.calendarForm = this.formBuilder.group({
        start: new FormControl<Date | null>(this.startDate.value),
        end: new FormControl<Date | null>(this.endDate.value),
      });

      this.dataChangeFromHeader();
    });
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

    this.getTimeReport();
  }

  dateRangeChange(dateRangeStart: any, dateRangeEnd: any): void {
    if (dateRangeStart !== '' && dateRangeEnd !== '') {
      this.dataChangeFromHeader();
    }
  }

  lessWeek(): void {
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

    this.startDate.setValue(this.calendarForm.controls.start.value);
    this.endDate.setValue(this.calendarForm.controls.end.value);
    this.dataChangeFromHeader();
  }

  addWeek(): void {
    this.calendarForm = this.formBuilder.group({
      start: new Date(
        new Date(this.calendarForm.controls.end.value).setDate(
          new Date(this.calendarForm.controls.end.value).getDate() + 1
        )
      ),
      end: new Date(
        new Date(this.calendarForm.controls.end.value).setDate(
          new Date(this.calendarForm.controls.end.value).getDate() + 7
        )
      ),
    });
    this.dataChangeFromHeader();
  }
  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  pageChanged(pageIndex: number): void {
    if (this.listParameters.pageNumber !== pageIndex) {
      this.listParameters.pageNumber = pageIndex;
      this.getTimeReport();
    }
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageNumber = 1;
    this.listParameters.pageSize = val;
    this.getTimeReport();
  }

  togglePaginator(val: any): void {
    this.showPaginator = val;
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.setSortBy(sortBy);

    this.getTimeReport();
  }

  setSortBy(sortBy: string): void {
    switch (this.selectedGroupBy) {
      case 1: // group by client
        this.listParameters.sortBy = sortBy;
        break;
      case 2: // group by job
        this.listParameters.sortBy = sortBy === 'client' ? 'jobId' : sortBy;
        break;
      case 3: // group by task
        switch (sortBy) {
          case 'client':
            this.listParameters.sortBy = 'task';
            break;

          case 'task':
            this.listParameters.sortBy = 'client';
            break;

          default:
            this.listParameters.sortBy = sortBy;
            break;
        }
        break;
      case 4: // group by user
        switch (sortBy) {
          case 'client':
            this.listParameters.sortBy = 'user';
            break;

          case 'task':
            this.listParameters.sortBy = 'client';
            break;

          case 'user':
            this.listParameters.sortBy = 'task';
            break;

          default:
            this.listParameters.sortBy = sortBy;
            break;
        }

        break;
      case 5: // group by date
        this.listParameters.sortBy = sortBy === 'client' ? 'date' : sortBy;
        break;
    }
  }

  setDisplayedColumns(): void {
    if (!this.isAdministrativeFieldVisible) {
      this.displayedColumns = this.displayedColumns.filter(
        (element) =>
          element !== 'cost' &&
          element !== 'amount' &&
          element !== 'profitAmount'
      );
    }
  }
}
