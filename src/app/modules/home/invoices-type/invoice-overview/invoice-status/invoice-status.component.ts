import { DatePipe } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { InvoiceOverviewRequestModel } from '@app/core/models';
import { GetInvoiceCountByStatus } from '@app/core/store';
import { Store } from '@ngxs/store';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexPlotOptions,
  ApexStroke,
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
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  stroke: ApexStroke;
  title: ApexTitleSubtitle;
  tooltip: ApexTooltip;
  fill: ApexFill;
  legend: ApexLegend;
  grid: ApexGrid;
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
  selector: 'app-invoice-status',
  templateUrl: './invoice-status.component.html',
  styleUrls: ['./invoice-status.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class InvoiceStatusComponent {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  overview: any;
  invoiceCountByStatus: any = [];
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  filter = 1;
  start: string = '';
  end: string = '';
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
      this.getInvoiceCountByStatus();
    });
  }

  getInvoiceCountByStatus(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(new GetInvoiceCountByStatus(this.invoiceOverviewRequestModel))
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.invoiceCountByStatus;
          if (this.overview) {
            this.setChartData(this.overview);
          } else {
            this.invoiceCountByStatus = [];
          }
        },
        (error) => {
          this.invoiceCountByStatus = [];
        }
      );
  }

  setChartData(data: any): void {
    let tempSeries: any = [];
    data.forEach((element, i) => {
      tempSeries.push({
        name:
          '<span>' +
          element.status +
          '</span> <span>£ ' +
          element.totalAmount +
          '</span>',
        data: [element.totalAmount],
      });
    });

    this.invoiceCountByStatus = data;
    this.chartOptions = {
      series: tempSeries,
      chart: {
        type: 'bar',
        height: 90,
        stacked: true,
        stackType: '100%',
        toolbar: {
          show: false,
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
        },
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        show: false,
        width: 1,
        colors: [
          '#AE9AE8',
          '#7B76D3',
          '#F4C64D',
          '#F2816F',
          '#BA5397',
          '#7A5295',
        ],
      },
      xaxis: {
        categories: [''],
        labels: {
          formatter: function (val) {
            return '';
          },
        },
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
      },
      tooltip: {
        y: {
          formatter: function (val) {
            return '£' + '&nbsp;' + val;
          },
        },
      },
      grid: {
        show: false,
      },
      fill: {
        opacity: 1,
        colors: [
          '#AE9AE8',
          '#7B76D3',
          '#F4C64D',
          '#F2816F',
          '#BA5397',
          '#7A5295',
        ],
      },
      legend: {
        position: 'bottom',
        offsetX: 0,
        offsetY: 140,
        floating: true,
        markers: {
          fillColors: [
            '#AE9AE8',
            '#7B76D3',
            '#F4C64D',
            '#F2816F',
            '#BA5397',
            '#7A5295',
          ],
        },
      },
    };
  }
}
