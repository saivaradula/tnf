import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import {
  InvoiceAmountByInvoiceMonthDataModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetClientBalanceByInvoiceId } from '@app/core/store';
import { Store } from '@ngxs/store';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexLegend,
  ApexPlotOptions,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
  ChartComponent,
} from 'ng-apexcharts';

import { ChartTheme, ILoadedEventArgs } from '@syncfusion/ej2-angular-charts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  legend: ApexLegend;
  stroke: ApexStroke;
  fill: ApexFill;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-top-client-balance',
  templateUrl: './top-client-balance.component.html',
  styleUrls: ['./top-client-balance.component.scss'],
})
export class TopClientBalanceComponent implements OnInit {
  public chartArea: Object = {
    border: {
      width: 0,
    },
  };
  //Initializing Chart Width
  public width: string = '100%';
  public data: Object[] = [
    { Country: 'Client1', GDP: 240, WorldShare: 240 },
    { Country: 'Client2', GDP: 100, WorldShare: 100 },
    { Country: 'Client3', GDP: 50, WorldShare: 50 },
    { Country: 'Client4', GDP: 210, WorldShare: 210 },
    { Country: 'Client5', GDP: 80, WorldShare: 80 },
  ];
  //Initializing Marker
  public marker: Object = {
    dataLabel: {
      visible: false,
      position: 'Top',
      font: {
        color: '#ffffff',
      },
    },
  };
  //Initializing Primary X Axis
  public primaryXAxis: Object = {
    valueType: 'Category',
    majorGridLines: { width: 0 },
  };
  //Initializing Primary Y Axis
  public primaryYAxis: Object = {
    labelFormat: '{value}',
    edgeLabelPlacement: 'Shift',
    majorTickLines: { width: 0 },
    lineStyle: { width: 0 },
  };
  public tooltip: Object = {
    enable: true,
    format: '<span>${point.x}</span> : £ <span>${point.y}</span>',
    header: '',
  };
  public legend: Object = {
    visible: false,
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

  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  filter = 1;
  start: string = '';
  end: string = '';
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  overview: any;
  clientBalanceByInvoiceId: InvoiceAmountByInvoiceMonthDataModel;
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
      this.getClientBalanceByInvoiceId();
    });
  }

  getClientBalanceByInvoiceId(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(
        new GetClientBalanceByInvoiceId(this.invoiceOverviewRequestModel)
      )
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.clientBalanceByInvoiceId;
          if (this.overview) {
            this.setChartData(this.overview);
          } else {
            this.clientBalanceByInvoiceId = {
              series: [],
              categories: [],
            };
          }
        },
        (error) => {
          this.clientBalanceByInvoiceId = {
            series: [],
            categories: [],
          };
        }
      );
  }

  setChartData(data: any): void {
    this.clientBalanceByInvoiceId = data;
    this.chartOptions = {
      series: this.clientBalanceByInvoiceId.series,
      chart: {
        type: 'bar',
        height: 210,
        toolbar: {
          show: false,
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: '30%',
          dataLabels: {
            position: 'top',
          },
        },
      },
      fill: {
        opacity: 1,
        colors: ['#F4C64D'],
      },
      dataLabels: {
        enabled: true,
        offsetX: -6,
        style: {
          fontSize: '12px',
          colors: ['#fff'],
        },
      },
      legend: {
        show: false,
      },
      stroke: {
        show: true,
        width: 1,
        colors: ['#fff'],
      },
      tooltip: {
        y: {
          formatter: function (val) {
            return '£' + '&nbsp;' + val;
          },
        },
      },
      xaxis: {
        categories: this.clientBalanceByInvoiceId.categories,
        labels: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
      },
    };
  }
}
