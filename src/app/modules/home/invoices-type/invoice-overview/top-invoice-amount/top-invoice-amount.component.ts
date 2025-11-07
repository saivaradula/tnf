import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import {
  ClientByInvoiceAmountModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetClientByInvoiceAmount } from '@app/core/store';
import { Store } from '@ngxs/store';
import {
  AccumulationTheme,
  IAccLoadedEventArgs,
} from '@syncfusion/ej2-angular-charts';
import { Browser } from '@syncfusion/ej2-base';
import {
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexLegend,
  ApexNonAxisChartSeries,
  ApexResponsive,
  ApexTooltip,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  responsive: ApexResponsive[];
  labels: any;
  fill: ApexFill;
  dataLabels: ApexDataLabels;
  legend: ApexLegend;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-top-invoice-amount',
  templateUrl: './top-invoice-amount.component.html',
  styleUrls: ['./top-invoice-amount.component.scss'],
})
export class TopInvoiceAmountComponent implements OnInit {
  public data: Object[] = [
    { x: 'Deep Jhaveri', y: 30, text: '30' },
    { x: 'Tia Connoly', y: 15, text: '15' },
    { x: 'Naomi Myers', y: 20, text: '20' },
    { x: 'Jennifer Rohn', y: 25, text: '25' },
    { x: 'Kane Williams', y: 10, text: '10' },
  ];
  //Initializing Legend
  public legendSettings: Object = {
    visible: true,
    toggleVisibility: false,
    position: Browser.isDevice ? 'Bottom' : 'Right',
    height: Browser.isDevice ? '30%' : '60%',
    width: Browser.isDevice ? '60%' : '40%',
    textWrap: 'Wrap',
    maximumLabelWidth: 150,
  };
  // public title: string = Browser.isDevice ? "Browser Market Share" : '';
  public innerRadius: string = '0%';
  public startAngle: number = 40;
  public radius: string = '90%';
  //Initializing Datalabel
  public dataLabel: Object = {
    name: 'text',
    visible: true,
    font: {
      color: '#ffffff',
    },
  };
  // public annotations: ChartAnnotationSettingsModel[] = [
  //     {
  //         content : Browser.isDevice ? " " : "<div style='font-Weight:600;font-size:14px'>Browser<br>Market<br>Share</div>", region:"Series",
  //         x:"51%", y:"50%"
  //     }
  // ];

  // custom code start
  public load(args: IAccLoadedEventArgs): void {
    let selectedTheme: string = location.hash.split('/')[1];
    selectedTheme = selectedTheme ? selectedTheme : 'Material';
    args.accumulation.theme = <AccumulationTheme>(
      (selectedTheme.charAt(0).toUpperCase() + selectedTheme.slice(1))
        .replace(/-dark/i, 'Dark')
        .replace(/contrast/i, 'Contrast')
    );
  }
  public tooltip: Object = {
    enable: true,
    format: '<span>${point.x}</span> : £ <span>${point.y}%</span>',
    header: '',
  };

  public palette?: string[];
  ngOnInit(): void {
    this.palette = [
      '#B9DD94',
      '#7CB5EC',
      '#F1D071',
      '#F2816F',
      '#BFBBE9',
      '#FFD1A7',
      '#7CB5EC',
    ];
  }

  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  filter = 1;
  start: string = '';
  end: string = '';
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  overview: any;
  clientByInvoiceAmountData: ClientByInvoiceAmountModel;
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
  //     this.getClientByInvoiceAmount();
  //   });
  // }

  getClientByInvoiceAmount(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(new GetClientByInvoiceAmount(this.invoiceOverviewRequestModel))
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.clientByInvoiceAmount;
          if (this.overview) {
            this.setChartData(this.overview);
          } else {
            this.clientByInvoiceAmountData = {
              series: [],
              labels: [],
            };
          }
        },
        (error) => {
          this.clientByInvoiceAmountData = {
            series: [],
            labels: [],
          };
        }
      );
  }

  setChartData(data: any): void {
    this.clientByInvoiceAmountData = data;
    this.chartOptions = {
      series: this.clientByInvoiceAmountData.series,
      chart: {
        width: 220,
        height: 220,
        type: 'pie',
      },
      fill: {
        colors: ['#7B76D3', '#7A5295', '#BA5397', '#7B7644', '#7B45D3'],
      },
      legend: {
        position: 'right',
        horizontalAlign: 'right',
        offsetX: -210,
        offsetY: 10,
        width: 180,
        floating: true,
        markers: {
          fillColors: ['#7B76D3', '#7A5295', '#BA5397', '#7B7644', '#7B45D3'],
        },
      },
      dataLabels: {
        enabled: false,
      },
      tooltip: {
        fillSeriesColor: true,
        marker: {
          fillColors: ['#7B76D3', '#7A5295', '#BA5397', '#7B7644', '#7B45D3'],
        },
        y: {
          formatter: function (val) {
            return '£' + '&nbsp;' + val;
          },
        },
      },
      labels: this.clientByInvoiceAmountData.labels,
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200,
            },
            legend: {
              position: 'bottom',
            },
          },
        },
      ],
    };
  }
}
