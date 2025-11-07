import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import {
  DashboardFilterTypes,
  DecreaseSummaryMessage,
  IncreaseSummaryMessage,
} from '@app/core/enums';
import { FilterTypes, InvoiceOverviewRequestModel } from '@app/core/models';
import {
  GetInvoiceOverviewCardData,
  GetStartWeekAndEndWeek,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subscription } from 'rxjs';
export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};
@Component({
  selector: 'app-invoice-overview',
  templateUrl: './invoice-overview.component.html',
  styleUrls: ['./invoice-overview.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class InvoiceOverviewComponent implements OnInit {
  filterSelectionId = 1;
  filter = 1;
  showCalendar = false;
  calendarForm: FormGroup;
  startDate = new FormControl({ value: new Date(), disabled: true });
  endDate = new FormControl({ value: new Date(), disabled: true });
  start: string = '';
  end: string = '';
  filterTypes = FilterTypes;
  triggerFilterData: BehaviorSubject<any> = new BehaviorSubject<any>({
    dateFilter: this.filter ?? 0,
    startDate: this.start,
    endDate: this.end,
  });
  overview: any;
  monthOfYear = +new Date().getMonth() + 1;
  invoiceId = Guid.EMPTY as unknown as Guid;
  tasksTimelog: any = [];
  workingTodays: any = [];

  subscriptionRouting: Subscription;
  invoiceFilter = '6';
  dueFilter = '6';
  monthFilter = '2';
  clientFilter = '2';
  balanceFilter = '2';
  incomeFilter = '2';
  weekFilter = '0';

  @Input()
  triggerMonthChange: any;
  dashboardFilterTypes = DashboardFilterTypes;
  totalInvoiceSummaryMessage = '';
  paidAmountSummaryMessage = '';
  unpaidAmountsummaryMessage = '';
  overdueAmountSummaryMessage = '';
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  disableDropList = true;

  constructor(
    private store: Store,
    public formBuilder: FormBuilder,
    public datepipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getInvoiceOverviewCardData();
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
    let filterData = {
      dateFilter: this.filter ?? 0,
      startDate: this.start,
      endDate: this.end,
    };
    this.triggerFilterData.next(filterData);
    this.getInvoiceOverviewCardData();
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

  getInvoiceOverviewCardData(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(
        new GetInvoiceOverviewCardData(this.invoiceOverviewRequestModel)
      )
      .pipe()
      .subscribe((res) => {
        this.overview = res.overview.invoiceOverviewCardData;
        this.setMessageForSummary();
      });
  }

  setMessageForSummary(): void {
    this.totalInvoiceSummaryMessage = 'N/A';
    this.paidAmountSummaryMessage = 'N/A';
    this.unpaidAmountsummaryMessage = 'N/A';
    this.overdueAmountSummaryMessage = 'N/A';
    const messageMappings = {
      0: {
        ThisWeek: DecreaseSummaryMessage.ThisWeek,
        LastWeek: DecreaseSummaryMessage.LastWeek,
        ThisMonth: DecreaseSummaryMessage.ThisMonth,
        LastMonth: DecreaseSummaryMessage.LastMonth,
        ThisQuarter: DecreaseSummaryMessage.ThisQuarter,
        LastQuarter: DecreaseSummaryMessage.LastQuarter,
        ThisYear: DecreaseSummaryMessage.ThisYear,
        LastYear: DecreaseSummaryMessage.LastYear,
      },
      1: {
        ThisWeek: IncreaseSummaryMessage.ThisWeek,
        LastWeek: IncreaseSummaryMessage.LastWeek,
        ThisMonth: IncreaseSummaryMessage.ThisMonth,
        LastMonth: IncreaseSummaryMessage.LastMonth,
        ThisQuarter: IncreaseSummaryMessage.ThisQuarter,
        LastQuarter: IncreaseSummaryMessage.LastQuarter,
        ThisYear: IncreaseSummaryMessage.ThisYear,
        LastYear: IncreaseSummaryMessage.LastYear,
      },
    };

    const totalInvoiceScore = this.overview?.totalInvoiceScore;
    const totalPaidInvoiceScore = this.overview?.totalPaidInvoiceScore;
    const totalUnPaidInvoiceScore = this.overview?.totalUnPaidInvoiceScore;
    const totalOverdueScore = this.overview?.totalOverdueScore;
    const filterType = this.dashboardFilterTypes[this.filterSelectionId];

    if (
      totalInvoiceScore !== undefined &&
      messageMappings[totalInvoiceScore][filterType]
    ) {
      this.totalInvoiceSummaryMessage =
        messageMappings[totalInvoiceScore][filterType];
    }

    if (
      totalPaidInvoiceScore !== undefined &&
      messageMappings[totalPaidInvoiceScore][filterType]
    ) {
      this.paidAmountSummaryMessage =
        messageMappings[totalPaidInvoiceScore][filterType];
    }

    if (
      totalUnPaidInvoiceScore !== undefined &&
      messageMappings[totalUnPaidInvoiceScore][filterType]
    ) {
      this.unpaidAmountsummaryMessage =
        messageMappings[totalUnPaidInvoiceScore][filterType];
    }

    if (
      totalOverdueScore !== undefined &&
      messageMappings[totalOverdueScore][filterType]
    ) {
      this.overdueAmountSummaryMessage =
        messageMappings[totalOverdueScore][filterType];
    }
  }
}
