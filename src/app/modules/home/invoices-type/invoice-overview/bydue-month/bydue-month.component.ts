import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import {
  InvoiceAmountByInvoiceMonthDataModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetInvoiceBalanceAmountByDueMonth } from '@app/core/store';
import { Store } from '@ngxs/store';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexPlotOptions,
  ApexResponsive,
  ApexTooltip,
  ApexXAxis,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  xaxis: ApexXAxis;
  legend: ApexLegend;
  grid: ApexGrid;
  colors: string[];
  fill: ApexFill;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-bydue-month',
  templateUrl: './bydue-month.component.html',
  styleUrls: ['./bydue-month.component.scss'],
})
export class BydueMonthComponent implements OnInit {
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

  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;

  filter = 1;
  start: string = '';
  end: string = '';
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  overview: any;
  invoiceBalanceAmountByDueMonthData: InvoiceAmountByInvoiceMonthDataModel;

  @Input()
  triggerFilterData: any;

  constructor(
    private store: Store,
    public formBuilder: FormBuilder,
    public datepipe: DatePipe
  ) {}

  // ngOnInit(): void {
  //   this.triggerFilterData.subscribe((res) => {
  //     this.filter = res.dateFilter;
  //     this.start = res.startDate;
  //     this.end = res.endDate;
  //     this.getInvoiceBalanceAmountByDueMonth();
  //   });
  // }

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
            this.setChartData(this.overview);
          } else {
            this.invoiceBalanceAmountByDueMonthData = {
              series: [],
              categories: [],
            };
          }
        },
        (error) => {
          this.invoiceBalanceAmountByDueMonthData = {
            series: [],
            categories: [],
          };
        }
      );
  }

  setChartData(data: any): void {
    this.invoiceBalanceAmountByDueMonthData = data;

    this.chartOptions = {
      series: this.invoiceBalanceAmountByDueMonthData.series,
      chart: {
        height: 300,
        type: 'bar',
        toolbar: {
          show: false,
        },
      },
      fill: {
        opacity: 1,
        colors: ['#F2816F'],
      },
      plotOptions: {
        bar: {
          columnWidth: '45%',
          distributed: true,
        },
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        show: false,
        offsetX: 0,
        offsetY: 8,
        markers: {
          fillColors: ['#F2816F'],
        },
      },
      grid: {
        show: false,
      },
      tooltip: {
        y: {
          formatter: function (val) {
            return '£' + '&nbsp;' + val;
          },
        },
      },
      xaxis: {
        labels: {
          show: true,
        },
        categories: this.setCategoryData(
          this.invoiceBalanceAmountByDueMonthData.categories
        ),
      },
    };
  }

  setCategoryData(data: any): any {
    let categories: any[] = [];
    data.forEach((element) => {
      let param: any;
      param = element.split(' ');
      categories.push(param);
    });
    return categories;
  }

  ngOnInit(): void {
    this.tooltip = { enable: true };
    this.chartData = [
      { country: 'Sunday', gold: 60 },
      { country: 'Monday', gold: 80 },
      { country: 'Tuesday', gold: 40 },
      { country: 'Wednesday', gold: 100 },
      { country: 'Thursday', gold: 50 },
      { country: 'Friday', gold: 70 },
      { country: 'Saturday', gold: 85 },
    ];
    this.primaryXAxis = {
      valueType: 'Category',
    };
    this.primaryYAxis = {
      minimum: 0,
      maximum: 100,
    };
  }
}
