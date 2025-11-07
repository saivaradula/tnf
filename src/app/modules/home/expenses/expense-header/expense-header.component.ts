import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';
import { ExpenseStatus, ExportType, Modules } from '@app/core/enums';
import {
  ExpenseType,
  Expenses,
  FilterTypes,
  GlobalComponent,
  MainListParameters,
  Pagination,
  SideListModel,
} from '@app/core/models';
import { CommonService } from '@app/core/services';
import {
  GetAllExpenseType,
  GetStartWeekAndEndWeek,
  GetUsersByPermission,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';

@Component({
  selector: 'app-expense-header',
  templateUrl: './expense-header.component.html',
  styleUrls: ['./expense-header.component.scss'],
})
export class ExpenseHeaderComponent implements OnInit, OnDestroy {
  moduleId = Modules.Expenses;
  paginationParameters: Pagination = new Pagination();
  exportType = ExportType;
  showCalendar = false;
  isAllSelected = false;
  expenseList: Expenses[];
  ids?: Array<Guid>;
  totalSelectedRecords = 0;
  filter = 1;
  startDate = new FormControl();
  endDate = new FormControl();
  start: string = '';
  end: string = '';
  calendarForm: FormGroup;
  filterTypes = FilterTypes;
  defaultExpenseStatus = ExpenseStatus.All.toString();
  expenseStatus = ExpenseStatus;
  listParameters: MainListParameters = new MainListParameters();
  search = '';

  selectedExpenseTypeId = Guid.EMPTY as unknown as Guid;
  expenseTypeList: ExpenseType[] = [];

  selectedUserId = Guid.EMPTY as unknown as Guid;
  isRegularUser = this.globalComponent.isRegularUser();
  isManager = this.globalComponent.isManager();
  @Output()
  readonly triggerDataFromHeader = new EventEmitter<any>();

  @Output()
  readonly triggerExport = new EventEmitter<any>();
  allUsers?: Array<SideListModel>;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    private commonService: CommonService,
    private store: Store,
    private formBuilder: UntypedFormBuilder,
    private datePipe: DatePipe,
    private globalComponent: GlobalComponent
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getStartWeekAndEndWeek(true);
    this.getExpenseTypesList();
    this.bindUsers();

    if (this.isRegularUser) {
      this.selectedUserId = this.globalComponent.getLoggedInUserId();
    }

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.dataChangeFromHeader();
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  getExpenseTypesList(): void {
    this.store
      .dispatch(new GetAllExpenseType())
      .pipe(
        tap((res) => {
          this.expenseTypeList = res.expenseType.expenseTypeList;
        })
      )
      .subscribe();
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

  onExpenseTypeSelectionChange(val: any): void {
    this.selectedExpenseTypeId = val;
    this.listParameters.pageNumber = 1;
    this.dataChangeFromHeader();
  }

  onUserSelectionChange(val: any): void {
    this.selectedUserId = val;
    this.listParameters.pageNumber = 1;
    this.dataChangeFromHeader();
  }

  onAddClick(): void {
    this.commonService.onAddRouting(this.moduleId);
  }

  onSearch(event: any): void {
    this.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  onStatusChange(val: any): void {
    this.listParameters.filter = val;
    this.listParameters.pageNumber = 1;
    this.dataChangeFromHeader();
  }

  getSelectedIds(data?: any): void {
    this.ids = [];

    if (data === undefined) {
      this.expenseList.forEach((x) =>
        x.isSelected
          ? this.ids!.push(x.universalId!)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.ids.push(data.universalId);
    }
  }

  export(format: number, isPrint: boolean): void {
    const triggerExport = {
      format,
      filter: this.paginationParameters.filter,
      isPrint,
      dateFilter: this.filter,
      startDate:
        this.datePipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datePipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
      search: this.search,
      userId: this.selectedUserId,
      expenseTypeId: this.selectedExpenseTypeId,
      expenseStatus: this.listParameters.filter,
    };

    this.triggerExport.emit(triggerExport);
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  deSelectAll(): void {
    this.expenseList.forEach((x) => (x.isSelected = false));
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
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

  getStartWeekAndEndWeek(isFromInit?: boolean): void {
    this.store.dispatch(new GetStartWeekAndEndWeek()).subscribe((res) => {
      this.startDate.setValue(
        res.setting.startWeekAndEndWeek.startDate ?? null
      );
      this.endDate.setValue(res.setting.startWeekAndEndWeek.endDate ?? null);

      this.calendarForm = this.formBuilder.group({
        start: new FormControl<Date | null>(this.startDate.value),
        end: new FormControl<Date | null>(this.endDate.value),
      });

      this.dataChangeFromHeader(isFromInit);
    });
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
    this.startDate.setValue(this.calendarForm.controls.start.value);
    this.endDate.setValue(this.calendarForm.controls.end.value);
    this.dataChangeFromHeader();
  }

  setForm(): void {
    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
  }

  dataChangeFromHeader(isFromInit?: boolean): void {
    this.end =
      this.filter < 9
        ? ''
        : this.datePipe.transform(
            this.calendarForm.controls.end.value,
            'yyyy-MM-dd'
          )!;
    this.start =
      this.filter < 9
        ? ''
        : this.datePipe.transform(
            this.calendarForm.controls.start.value,
            'yyyy-MM-dd'
          )!;

    const expenseModule = {
      dateFilter: this.filter,
      startDate:
        this.datePipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datePipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
      search: this.search,
      userId: this.selectedUserId,
      expenseTypeId: this.selectedExpenseTypeId,
      expenseStatus: this.listParameters.filter,
      isFromInit: isFromInit,
    };

    this.triggerDataFromHeader.emit(expenseModule);
  }

  dateRangeChange(dateRangeStart: any, dateRangeEnd: any): void {
    if (dateRangeStart !== '' && dateRangeEnd !== '') {
      this.dataChangeFromHeader();
    }
  }
}
