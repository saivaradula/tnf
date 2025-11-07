import { DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import {
  InvoiceAmountByInvoiceMonthDataModel,
  InvoiceOverviewRequestModel,
  RevenueChartFilterTypes,
} from '@app/core/models';
import { Store } from '@ngxs/store';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexPlotOptions,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  xaxis: ApexXAxis;
  fill: ApexFill;
  title: ApexTitleSubtitle;
  tooltip: ApexTooltip;
};

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-revenue-flow',
  templateUrl: './revenue-flow.component.html',
  styleUrls: ['./revenue-flow.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class RevenueFlowComponent implements OnInit {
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
      { country: 'Sun', gold: 12 },
      { country: 'Mon', gold: 10 },
      { country: 'Tue', gold: 9 },
      { country: 'Wed', gold: 18 },
      { country: 'Thu', gold: 10 },
      { country: 'Fri', gold: 17 },
      { country: 'Sat', gold: 8 },
    ];
    this.primaryXAxis = {
      valueType: 'Category',
    };
    this.primaryYAxis = {
      minimum: 0,
      // maximum: 100
    };
  }

  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  filterTypes = RevenueChartFilterTypes;
  filterSelectionId = 1;
  filter = 1;
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  overview: any;
  revenueFlowData: InvoiceAmountByInvoiceMonthDataModel;
  constructor(
    private store: Store,
    public formBuilder: FormBuilder,
    public datepipe: DatePipe
  ) {}

  onSelectionChange(val: any): void {
    this.filter = +val;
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

  setChartData(data: any): void {
    this.revenueFlowData = data;
    this.chartOptions = {
      series: this.revenueFlowData.series,
      chart: {
        height: 350,
        type: 'bar',
        toolbar: {
          show: false,
        },
      },
      plotOptions: {
        bar: {
          columnWidth: '50%',
          dataLabels: {
            position: 'top', // top, center, bottom
          },
        },
      },
      dataLabels: {
        enabled: true,
        formatter: function (val) {
          return val.toString();
        },
        offsetY: -20,
        style: {
          fontSize: '12px',
          colors: ['#304758'],
        },
      },
      xaxis: {
        categories: this.setCategoryData(this.revenueFlowData.categories),
        labels: {
          show: true,
          rotate: 0,
          style: {
            fontSize: '11px',
          },
        },
        position: 'bottom',
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        tooltip: {
          enabled: false,
          offsetY: -35,
        },
      },
      fill: {
        opacity: 1,
        colors: ['#7B76D3'],
      },
      yaxis: {
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        labels: {
          show: false,
          formatter: function (val) {
            return val.toString();
          },
        },
      },
      title: {
        text: '',
        offsetY: 320,
        align: 'center',
        style: {
          color: '#444',
        },
      },
    };
  }
}
