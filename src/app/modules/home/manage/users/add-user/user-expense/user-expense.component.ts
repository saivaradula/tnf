import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatSort } from '@angular/material/sort';
import { CommonNotificationText, ExpenseStatus } from '@app/core/enums';
import {
  Expenses,
  FilterTypes,
  MainListParameters,
  UserExpenseParameters,
} from '@app/core/models';
import {
  GetStartWeekAndEndWeek,
  GetUserExpenseByModuleId,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-user-expense',
  templateUrl: './user-expense.component.html',
  styleUrls: ['./user-expense.component.scss'],
})
export class UserExpenseComponent implements OnInit {
  filterTypes = FilterTypes;
  startDate = new FormControl();
  endDate = new FormControl();
  start: string = '';
  end: string = '';
  calendarForm: FormGroup;
  showCalendar = false;
  filter = 1;
  userExpenseParameters: UserExpenseParameters;
  listParameters: MainListParameters = new MainListParameters();
  search = '';
  expenseStatus = ExpenseStatus;
  expenseList: Expenses[];
  commonNotificationText = CommonNotificationText;

  displayedColumns: string[] = [
    'expenseCode',
    'expenseTypeName',
    'clientName',
    'taskName',
    'expenseDate',
    'isBillable',
    'totalPrice',
    'status',
  ];

  @Input()
  userId: Guid;

  @Input() triggerEditExpenseData: Observable<any>;

  @ViewChild(MatSort) sort: MatSort;

  constructor(
    private formBuilder: FormBuilder,
    private store: Store,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getList();

    this.triggerEditExpenseData.subscribe((data) => {
      this.getList();
    });
  }

  onSelectionChange(val: any): void {
    this.filter = +val;

    if (this.filter === 9) {
      this.showCalendar = true;
      this.getStartWeekAndEndWeek();
    } else {
      this.showCalendar = false;
      this.getList();
    }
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

      this.getList();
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
    this.getList();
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
  }

  setForm(): void {
    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
  }

  getParameters(): any {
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

    this.userExpenseParameters = {
      dateFilter: this.filter,
      startDate:
        this.datePipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datePipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.search,
    };

    return this.userExpenseParameters;
  }

  getList(): void {
    this.store
      .dispatch(new GetUserExpenseByModuleId(this.userId, this.getParameters()))
      .subscribe((res) => {
        this.expenseList = res.expense.userExpenseData;
      });
  }

  dateRangeChange(dateRangeStart: any, dateRangeEnd: any): void {
    if (dateRangeStart !== '' && dateRangeEnd !== '') {
      this.getList();
    }
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
  }

  onSearch(event: any): void {
    this.search = event.target.value;
    this.getList();
  }
}
