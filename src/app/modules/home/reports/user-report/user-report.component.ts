import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatSort } from '@angular/material/sort';
import {
  CommonNotificationText,
  ExportType,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  FilterTypes,
  MainListParameters,
  ReportExportParams,
  UserReportModel,
  UserReportSummaryModel,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  ExportUserReport,
  GetStartWeekAndEndWeek,
  UserReport,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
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

@Component({
  selector: 'app-user-report',
  templateUrl: './user-report.component.html',
  styleUrls: ['./user-report.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class UserReportComponent implements OnInit, OnDestroy {
  @ViewChild(MatSort) sort: MatSort;
  displayedColumns: string[] = [
    'user',
    'hours',
    'amount',
    'cost',
    'profitAmount',
  ];

  listParameters: MainListParameters = new MainListParameters();
  userReportList: Array<UserReportModel>;
  commonNotificationText = CommonNotificationText;
  isEmployee: boolean = false;
  filter = 1;
  startDate = new FormControl();
  endDate = new FormControl();
  start: string = '';
  end: string = '';
  calendarForm: FormGroup;
  showCalendar = false;
  filterTypes = FilterTypes;
  ids?: Array<Guid>;
  isAllSelected = false;
  exportType = ExportType;
  showPaginator = true;
  totalRecord = 0;
  employeeFilter = '0';
  filterSelectionId = 1;
  userReportSummary: UserReportSummaryModel;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    private store: Store,
    private datepipe: DatePipe,
    private formBuilder: FormBuilder,
    private notifier: NotificationService,
    private commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getUserReport();

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.getUserReport();
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  selectAll(event: any): void {
    this.userReportList.forEach((x) => (x.isSelected = event.checked));
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    this.isAllSelected = this.userReportList.every(
      (item: any) => item.isSelected === true
    );
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  getSelectedIds(data?: any): void {
    this.ids = [];

    if (data === undefined) {
      this.userReportList.forEach((x) =>
        x.isSelected
          ? this.ids!.push(x?.userId)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.ids.push(data.universalId);
    }
  }

  pageChanged(pageIndex: number): void {
    if (this.listParameters.pageNumber !== pageIndex) {
      this.listParameters.pageNumber = pageIndex;
      this.getUserReport();
    }
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageNumber = 1;
    this.listParameters.pageSize = val;
    this.getUserReport();
  }

  togglePaginator(val: any): void {
    this.showPaginator = val;
  }

  export(format: number, isPrint: boolean): void {
    this.getSelectedIds();

    if (this.userReportList.length > 0) {
      this.spinner.show();
      const exportParams: ReportExportParams = {
        format,
        filter: this.filter ?? 1,
        sortBy: this.listParameters.sortBy,
        sortOrder: this.listParameters.sortOrder,
        search: this.listParameters.search,
        isEmployee: this.isEmployee,
        startDate:
          this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
        endDate:
          this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
        isPrint,
        userIds: this.ids,
      };

      this.store.dispatch(new ExportUserReport(exportParams)).subscribe(
        () => {
          this.spinner.hide();
        },
        (error) => {
          this.spinner.hide();
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      );
      this.cancelSelectionClick();
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  deSelectAll(): void {
    this.userReportList.forEach((x) => (x.isSelected = false));
    this.isAllSelected = false;
  }

  setForm(): void {
    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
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

  onChange(event): void {
    if (event.value === '0') {
      this.isEmployee = false;
      this.displayedColumns = [
        'user',
        'hours',
        'amount',
        'cost',
        'profitAmount',
      ];
    } else {
      this.isEmployee = true;
      this.displayedColumns = [
        'user',
        'capacity',
        'hours',
        'remaining',
        'amount',
        'cost',
        'profitAmount',
      ];
    }
    this.getUserReport();
  }

  getParameter(): any {
    this.spinner.show();

    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.filter ?? 1,
      isEmployee: this.isEmployee,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };

    return queryParams;
  }

  getUserReport(): void {
    this.store
      .dispatch(new UserReport(this.getParameter()))
      .pipe(
        tap((res) => {
          if (res.report.userReport) {
            this.userReportSummary = res.report.userReport;
            this.userReportList = res.report.userReport?.data;
            if (this.userReportList.length > 0) {
              this.totalRecord = this.userReportList[0].totalCount;
            } else {
              this.totalRecord = 0;
            }
          } else {
            this.userReportList = [];
            this.totalRecord = 0;
          }
        })
      )
      .subscribe();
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

    this.getUserReport();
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

  onEmployeeChange(): void {
    if (this.employeeFilter === '0') {
      this.isEmployee = false;
    } else {
      this.isEmployee = true;
    }
    this.getUserReport();
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getUserReport();
  }
}
