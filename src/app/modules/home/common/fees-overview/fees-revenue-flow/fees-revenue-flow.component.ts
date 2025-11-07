import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import {
  InvoiceAmountByCategoryModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetRevenueFlow } from '@app/core/store';
import { Store } from '@ngxs/store';

@Component({
  selector: 'app-fees-revenue-flow',
  templateUrl: './fees-revenue-flow.component.html',
  styleUrls: ['./fees-revenue-flow.component.scss'],
})
export class FeesRevenueFlowComponent implements OnInit {
  public primaryXAxis?: Object;
  public chartData?: Object[];
  public title?: string;
  public primaryYAxis?: Object;
  public tooltip: Object = {
    enable: true,
    header: '<b>£ {point.tooltip}</b>',
    shared: true,
  };

  filter = 1;
  showCalendar = false;
  start: string = '';
  end: string = '';
  overview: Array<InvoiceAmountByCategoryModel>;

  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  @Input()
  triggerFilterData: any;

  constructor(private store: Store, public datepipe: DatePipe) {}

  ngOnInit(): void {
    this.tooltip = {
      enable: true,
      format: '<span>${point.tooltip}</span>',
      header: '',
    };
    this.chartData = [];
    this.primaryXAxis = {
      valueType: 'Category',
    };
    this.triggerFilterData.subscribe((res) => {
      this.filter = res.dateFilter;
      this.start = res.startDate;
      this.end = res.endDate;
      this.getRevenueFlow();
    });
  }

  getRevenueFlow(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(new GetRevenueFlow(this.invoiceOverviewRequestModel))
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.revenueFlowData;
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
