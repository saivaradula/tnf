import { FlatTreeControl } from '@angular/cdk/tree';
import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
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
  GroupByExpenseReport,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  FilterTypes,
  MainListParameters,
  ReportExportParams,
  TimeReportParameters,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  ExpenseReportList,
  ExportExpenseReport,
  GetStartWeekAndEndWeek,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { CookieService } from 'ngx-cookie-service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';
export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

interface ExpesneReportNode {
  clientId: string;
  id: string;
  task: string;
  taskId: string;
  type: string;
  expenseTypeId: string;
  userId: string;
  users: string;
  amount: string;
  totalItemCount: number;
  isSelected: boolean;
  clientName: string;
  expenseDate: string;
  expenseName: string;
  taskName: string;
  expenseTypeName: string;
  userName: string;
  expenseCode: string;
  data?: ExpesneReportNode[];
}

interface ExpesneReportFlatNode {
  expandable: boolean;
  clientId: string;
  id: string;
  task: string;
  taskId: string;
  expenseTypeId: string;
  type: string;
  userId: string;
  users: string;
  amount: string;
  totalItemCount: number;
  isSelected: boolean;
  clientName: string;
  expenseDate: string;
  expenseName: string;
  taskName: string;
  expenseTypeName: string;
  userName: string;
  expenseCode: string;
  level: number;
}

@Component({
  selector: 'app-expense-report',
  templateUrl: './expense-report.component.html',
  styleUrls: ['./expense-report.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class ExpenseReportComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = [
    'client',
    'id',
    'task',
    'type',
    'user',
    'amount',
  ];

  private transformer = (node: ExpesneReportNode, level: number) => {
    return {
      expandable: !!node.data && node.data.length > 0,
      clientId: node.clientId,
      id: node.id,
      taskId: node.taskId,
      task: node.task,
      expenseTypeId: node.expenseTypeId,
      type: node.type,
      userId: node.userId,
      users: node.users,
      amount: node.amount,
      totalItemCount: node.totalItemCount,
      isSelected: false,
      clientName: node.clientName,
      expenseDate: node.expenseDate,
      expenseName: node.expenseName,
      taskName: node.taskName,
      expenseTypeName: node.expenseTypeName,
      userName: node.userName,
      expenseCode: node.expenseCode,
      level: level,
    };
  };

  treeControl = new FlatTreeControl<ExpesneReportFlatNode>(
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
  hasChild = (_: number, node: ExpesneReportFlatNode) => node.expandable;
  @ViewChild(MatSort) sort: MatSort;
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
  selectedExpenseTypeIds: Guid[] = [];
  selectedTaskIds: Guid[] = [];
  selectedUserIds: Guid[] = [];
  selectedDates: string[] = [];
  reportParameters: TimeReportParameters;
  selectedGroupBy: number = 1;
  columnName: string = 'Client';
  groupByReport = GroupByExpenseReport;
  filterData: any;
  selectedClientName: string[] = [];
  selectedTaskName: string[] = [];
  selectedExpenseTypeName: string[] = [];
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
  @Output()
  readonly triggerClearAllFilter = new EventEmitter<any>();
  defaultGuid = Guid.EMPTY as unknown as Guid;
  isAdministrativeFieldVisible =
    this.cookieService.get('isAdministrativeFieldVisible') === 'true';

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    public datepipe: DatePipe,
    public store: Store,
    public formBuilder: FormBuilder,
    private commonService: CommonService,
    private notifier: NotificationService,
    public cookieService: CookieService,
    public spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.setDisplayedColumns();
    this.getExpenseReport();

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.getExpenseReport();
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  onStatusSelectionChange(): void {
    this.listParameters.pageNumber = 1;
    this.getExpenseReport();
  }

  toggleAllClick(): void {
    this.toggleAll = !this.toggleAll;
    if (this.toggleAll) {
      this.treeControl.collapseAll();
    } else {
      this.treeControl.expandAll();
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

          case x.expenseTypeId !== undefined:
            this.reportIds.push(
              this.commonService.convertStringToGuid(x.expenseTypeId)
            );
            break;

          case x.userId !== undefined:
            this.reportIds.push(
              this.commonService.convertStringToGuid(x.userId)
            );
            break;

          case x.expenseDate !== undefined:
            this.selectedDates.push(x.expenseDate);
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
        expenseTypeIds: this.selectedExpenseTypeIds,
        taskIds: this.selectedTaskIds,
        userIds: this.selectedUserIds,
        dates: this.selectedDates,
        groupBy: this.selectedGroupBy,
      };

      this.store.dispatch(new ExportExpenseReport(exportParams)).subscribe(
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

  initDataVar(): void {
    this.selectedClientIds = [];
    this.selectedTaskIds = [];
    this.selectedUserIds = [];
    this.selectedExpenseTypeIds = [];
    this.selectedClientName = [];
    this.selectedTaskName = [];
    this.selectedUserName = [];
    this.selectedExpenseTypeName = [];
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
    this.filterData.selectedExpenseTypeItems?.forEach((element) => {
      this.selectedExpenseTypeName.push(element.name);
      this.selectedExpenseTypeIds.push(element.universalId);
    });
    this.isFilterDetailShow = filterData.isDetailShow;
    this.getExpenseReport();
  }

  filterDetailShowHide(): void {
    this.isFilterDetailShow = !this.isFilterDetailShow;
  }

  clearAllFilter(): void {
    this.initDataVar();
    if (this.filterData) {
      this.filterData.selectedClientItems = [];
      this.filterData.selectedTaskItems = [];
      this.filterData.selectedUserItems = [];
      this.filterData.selectedExpenseTypeItems = [];
    }
    this.triggerClearAllFilter.emit();
    this.getExpenseReport();
    this.isFilterDetailShow = false;
  }

  onGroupSelectionChange(groupBy: any): void {
    this.selectedGroupBy = +groupBy;
    this.listParameters.sortBy = '';
    this.listParameters.sortOrder = true;
    this.changeColumn(this.selectedGroupBy);
    this.getExpenseReport();
  }

  changeColumn(groupBy: number): void {
    this.displayedColumns = ['client', 'id', 'task', 'type', 'user', 'amount'];
    if (groupBy === GroupByExpenseReport.ByClient) {
      this.columnName = 'Client';
    }

    if (groupBy === GroupByExpenseReport.ByTask) {
      this.columnName = 'Task';
    }

    if (groupBy === GroupByExpenseReport.ByExpenseType) {
      this.columnName = 'Expense Type';
    }

    if (groupBy === GroupByExpenseReport.ByUser) {
      this.columnName = 'User';
    }

    if (groupBy === GroupByExpenseReport.ByDate) {
      this.columnName = 'Date';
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
      expenseTypeIds: this.selectedExpenseTypeIds,
      taskIds: this.selectedTaskIds,
      userIds: this.selectedUserIds,
      groupBy: this.selectedGroupBy,
      status: +this.statusFilter,
    };
    return this.reportParameters;
  }

  getExpenseReport(): void {
    this.store
      .dispatch(new ExpenseReportList(this.getParameter()))
      .pipe(
        tap((res) => {
          this.isAllSelected = false;
          if (res.report.timeReport) {
            this.dataSource.data = res.report.expenseReport?.data
              ? res.report.expenseReport?.data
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

    this.getExpenseReport();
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
      this.getExpenseReport();
    }
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageNumber = 1;
    this.listParameters.pageSize = val;
    this.getExpenseReport();
  }

  togglePaginator(val: any): void {
    this.showPaginator = val;
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.setSortBy(sortBy);
    this.getExpenseReport();
  }

  setSortBy(sortBy: string): void {
    switch (this.selectedGroupBy) {
      case 1: // group by client
        this.listParameters.sortBy = sortBy;
        break;
      case 2: // group by task
        this.groupByTask(sortBy);
        break;
      case 3: // group by expense type
        this.groupByExpenseType(sortBy);
        break;
      case 4: // group by user
        this.groupByUser(sortBy);
        break;
      case 5: // group by date
        this.groupByDate(sortBy);
        break;
    }
  }

  groupByTask(sortBy: string) {
    if (sortBy === 'client') {
      this.listParameters.sortBy = 'task';
    } else if (sortBy === 'task') {
      this.listParameters.sortBy = 'client';
    } else {
      this.listParameters.sortBy = sortBy;
    }
  }

  groupByExpenseType(sortBy: string) {
    if (sortBy === 'client') {
      this.listParameters.sortBy = 'type';
    } else if (sortBy === 'task') {
      this.listParameters.sortBy = 'client';
    } else if (sortBy === 'type') {
      this.listParameters.sortBy = 'task';
    } else {
      this.listParameters.sortBy = sortBy;
    }
  }

  groupByUser(sortBy: string) {
    if (sortBy === 'client') {
      this.listParameters.sortBy = 'user';
    } else if (sortBy === 'type') {
      this.listParameters.sortBy = 'task';
    } else if (sortBy === 'user') {
      this.listParameters.sortBy = 'type';
    } else {
      this.listParameters.sortBy = sortBy;
    }
  }

  groupByDate(sortBy: string) {
    if (sortBy === 'client') {
      this.listParameters.sortBy = 'date';
    } else {
      this.listParameters.sortBy = sortBy;
    }
  }

  setDisplayedColumns(): void {
    if (!this.isAdministrativeFieldVisible) {
      this.displayedColumns = this.displayedColumns.filter(
        (element) => element !== 'amount'
      );
    }
  }
}
