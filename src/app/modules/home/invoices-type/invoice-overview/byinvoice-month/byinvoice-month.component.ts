import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import {
  InvoiceAmountByInvoiceMonthDataModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetInvoiceAmountByInvoiceMonth } from '@app/core/store';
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
  selector: 'app-byinvoice-month',
  templateUrl: './byinvoice-month.component.html',
  styleUrls: ['./byinvoice-month.component.scss'],
})
export class ByinvoiceMonthComponent implements OnInit {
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

  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;

  invoiceAmountByInvoiceMonthData: InvoiceAmountByInvoiceMonthDataModel;

  filter = 1;
  start: string = '';
  end: string = '';
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  overview: any;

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
  //     this.getInvoiceAmountByInvoiceMonth();
  //   });
  // }

  getInvoiceAmountByInvoiceMonth(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(
        new GetInvoiceAmountByInvoiceMonth(this.invoiceOverviewRequestModel)
      )
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.invoiceAmountByInvoiceMonthData;
          if (this.overview) {
            this.setChartData(this.overview);
          } else {
            this.invoiceAmountByInvoiceMonthData = {
              series: [],
              categories: [],
            };
          }
        },
        (error) => {
          this.invoiceAmountByInvoiceMonthData = {
            series: [],
            categories: [],
          };
        }
      );
  }

  setChartData(data: any): void {
    this.invoiceAmountByInvoiceMonthData = data;
    this.chartOptions = {
      series: this.invoiceAmountByInvoiceMonthData.series,
      chart: {
        height: 300,
        type: 'bar',
        toolbar: {
          show: false,
        },
      },
      fill: {
        opacity: 1,
        colors: ['#7B76D3'],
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
          fillColors: ['#7B76D3'],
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
          this.invoiceAmountByInvoiceMonthData.categories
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
}
