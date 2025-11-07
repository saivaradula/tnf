import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import {
  InvoiceAmountByInvoiceMonthDataModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetInvoiceBalanceAmountByDueMonth } from '@app/core/store';
import { Store } from '@ngxs/store';

@Component({
  selector: 'app-fees-due-month',
  templateUrl: './fees-due-month.component.html',
  styleUrls: ['./fees-due-month.component.scss'],
})
export class FeesDueMonthComponent implements OnInit {
  public primaryXAxis?: Object;
  public chartData?: Object[];
  public title?: string;
  public primaryYAxis?: Object;
  // public tooltip?: Object;
  public tooltip: Object = {
    enable: true,
    header: '<b>£ {point.tooltip}</b>',
    shared: true,
  };

  filter = 1;
  start: string = '';
  end: string = '';
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  overview: any;
  invoiceBalanceAmountByDueMonthData: InvoiceAmountByInvoiceMonthDataModel;

  @Input()
  triggerFilterData: any;

  constructor(private store: Store, public datepipe: DatePipe) {}

  ngOnInit(): void {
    this.tooltip = {
      enable: true,
      format: '<span>${point.tooltip}</span> ',
      header: '',
    };
    this.chartData = [
      { country: 'Sun', gold: 60 },
      { country: 'Mon', gold: 80 },
      { country: 'Tue', gold: 40 },
      { country: 'Wed', gold: 100 },
      { country: 'Thu', gold: 50 },
      { country: 'Fri', gold: 70 },
      { country: 'Sat', gold: 85 },
    ];
    this.primaryXAxis = {
      valueType: 'Category',
    };
    this.triggerFilterData.subscribe((res) => {
      this.filter = res.dateFilter;
      this.start = res.startDate;
      this.end = res.endDate;
      this.getInvoiceBalanceAmountByDueMonth();
    });
  }

  getInvoiceBalanceAmountByDueMonth(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(
        new GetInvoiceBalanceAmountByDueMonth(this.invoiceOverviewRequestModel)
      )
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.invoiceBalanceAmountByDueMonth;
          if (this.overview) {
            this.chartData = this.overview;
          } else {
            this.chartData = [];
          }
        },
        (error) => {
          this.chartData = [];
        }
      );
  }
}
