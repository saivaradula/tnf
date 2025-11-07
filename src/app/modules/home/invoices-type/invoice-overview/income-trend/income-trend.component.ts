import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import {
  InvoiceAmountByInvoiceMonthDataModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetInvoiceIncomeTrend } from '@app/core/store';
import { Store } from '@ngxs/store';
import { ChartTheme, ILoadedEventArgs } from '@syncfusion/ej2-angular-charts';
import { Browser } from '@syncfusion/ej2-base';

import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexMarkers,
  ApexStroke,
  ApexTitleSubtitle,
  ApexXAxis,
  ApexYAxis,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  dataLabels: ApexDataLabels;
  markers: ApexMarkers;
  tooltip: any; // ApexTooltip;
  yaxis: ApexYAxis;
  colors: string[];
  grid: ApexGrid;
  legend: ApexLegend;
  title: ApexTitleSubtitle;
  fill: ApexFill;
};

@Component({
  selector: 'app-income-trend',
  templateUrl: './income-trend.component.html',
  styleUrls: ['./income-trend.component.scss'],
})
export class IncomeTrendComponent implements OnInit {
  public data: Object[] = [
    { x: 'Jan', y: 90 },
    { x: 'Feb', y: 80 },
    { x: 'Mar', y: 50 },
    { x: 'Apr', y: 70 },
    { x: 'May', y: 30 },
    { x: 'Jun', y: 10 },
    { x: 'Jul', y: 100 },
    { x: 'Aug', y: 55 },
    { x: 'Sep', y: 20 },
    { x: 'Oct', y: 40 },
    { x: 'Nov', y: 45 },
    { x: 'Dec', y: 75 },
  ];
  public data1: Object[] = [
    { x: 'Jan', y: 40 },
    { x: 'Feb', y: 90 },
    { x: 'Mar', y: 80 },
    { x: 'Apr', y: 30 },
    { x: 'May', y: 80 },
    { x: 'Jun', y: 40 },
    { x: 'Jul', y: 30 },
    { x: 'Aug', y: 95 },
    { x: 'Sep', y: 50 },
    { x: 'Oct', y: 20 },
    { x: 'Nov', y: 15 },
    { x: 'Dec', y: 45 },
  ];

  //Initializing Primary X Axis
  public primaryXAxis: Object = {
    majorGridLines: { width: 0 },
    minorGridLines: { width: 0 },
    majorTickLines: { width: 0 },
    minorTickLines: { width: 0 },
    interval: 1,
    lineStyle: { width: 0 },
    valueType: 'Category',
    labelRotation: Browser.isDevice ? -45 : 0,
    labelIntersectAction: Browser.isDevice ? 'None' : 'Rotate45',
  };
  //Initializing Primary Y Axis
  public primaryYAxis: Object = {
    // title: 'Expense',
    lineStyle: { width: 0 },
    minimum: 0,
    // maximum: 400,
    interval: 100,
    majorTickLines: { width: 0 },
    majorGridLines: { width: 1 },
    minorGridLines: { width: 1 },
    minorTickLines: { width: 0 },
    labelFormat: '£ {value}',
  };
  public tooltip: Object = {
    enable: true,
  };
  public legend: Object = {
    visible: true,
    enableHighlight: true,
  };
  // custom code start
  public load(args: ILoadedEventArgs): void {
    let selectedTheme: string = location.hash.split('/')[1];
    selectedTheme = selectedTheme ? selectedTheme : 'Material';
    args.chart.theme = <ChartTheme>(
      (selectedTheme.charAt(0).toUpperCase() + selectedTheme.slice(1))
        .replace(/-dark/i, 'Dark')
        .replace(/contrast/i, 'Contrast')
    );
  }
  // custom code end
  public chartArea: Object = {
    border: {
      width: 0,
    },
  };
  public width: string = '100%';
  public marker: Object = {
    visible: true,
    height: 7,
    width: 7,
    shape: 'Circle',
    isFilled: true,
  };
  public marker1: Object = {
    visible: true,
    height: 7,
    width: 7,
    shape: 'Diamond',
    isFilled: true,
  };
  public marker2: Object = {
    visible: true,
    height: 5,
    width: 5,
    shape: 'Rectangle',
    isFilled: true,
  };
  public marker3: Object = {
    visible: true,
    height: 6,
    width: 6,
    shape: 'Triangle',
    isFilled: true,
  };

  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  filter = 1;
  start: string = '';
  end: string = '';
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  invoiceIncomeTrendData: InvoiceAmountByInvoiceMonthDataModel;
  overview: any;
  @Input()
  triggerFilterData: any;
  constructor(
    private store: Store,
    public formBuilder: FormBuilder,
    public datepipe: DatePipe
  ) {}
  ngOnInit(): void {
    this.triggerFilterData.subscribe((res) => {
      this.filter = res.dateFilter;
      this.start = res.startDate;
      this.end = res.endDate;
      this.getInvoiceIncomeTrend();
    });
  }

  getInvoiceIncomeTrend(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(new GetInvoiceIncomeTrend(this.invoiceOverviewRequestModel))
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.invoiceIncomeTrend;
          if (this.overview) {
            this.setChartData(this.overview);
          } else {
            this.invoiceIncomeTrendData = {
              series: [],
              categories: [],
            };
          }
        },
        (error) => {
          this.invoiceIncomeTrendData = {
            series: [],
            categories: [],
          };
        }
      );
  }

  setChartData(data: any): void {
    this.invoiceIncomeTrendData = data;
    this.chartOptions = {
      series: this.invoiceIncomeTrendData.series,
      chart: {
        height: 350,
        type: 'line',
        toolbar: {
          show: false,
        },
      },
      dataLabels: {
        enabled: false,
      },
      colors: ['#7B76D3', '#F2816F'],
      fill: {
        colors: ['#7B76D3', '#F2816F'],
      },
      stroke: {
        width: 3,
        curve: 'straight',
      },
      legend: {
        show: true,
        position: 'top',
        horizontalAlign: 'right',
        tooltipHoverFormatter: function (val, opts) {
          return (
            val +
            '&nbsp;' +
            '£' +
            ' - <strong>' +
            opts.w.globals.series[opts.seriesIndex][opts.dataPointIndex] +
            '</strong>'
          );
        },
      },
      markers: {
        size: 0,
        hover: {
          sizeOffset: 6,
        },
      },
      xaxis: {
        labels: {
          trim: false,
        },
        categories: this.setCategoryData(
          this.invoiceIncomeTrendData.categories
        ),
      },
      tooltip: {
        y: [
          {
            title: {
              formatter: function (val) {
                return val + '&nbsp;' + '£';
              },
            },
          },
          {
            title: {
              formatter: function (val) {
                return val + ' per session' + '&nbsp;' + '£';
              },
            },
          },
          {
            title: {
              formatter: function (val) {
                return val;
              },
            },
          },
        ],
      },
      grid: {
        borderColor: '#f1f1f1',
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
