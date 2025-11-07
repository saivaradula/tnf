import { DatePipe } from '@angular/common';
import { Component, Input, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import {
  InvoiceOverviewRequestModel,
  PaymentAmountByPaymentMethod,
} from '@app/core/models';
import { GetPaymentAmountByPaymentMethod } from '@app/core/store';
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
  selector: 'app-payment-methods',
  templateUrl: './payment-methods.component.html',
  styleUrls: ['./payment-methods.component.scss'],
})
export class PaymentMethodsComponent {
  public data: Object[] = [
    { x: 'Bank Payment', y: 20, text: '20' },
    { x: 'Card', y: 10, text: '10' },
    { x: 'Cash', y: 15, text: '15' },
    { x: 'Cheque', y: 25, text: '25' },
    { x: 'Other', y: 5, text: '5' },
    { x: 'Paypal', y: 10, text: '10' },
    { x: 'Stripe', y: 15, text: '15' },
  ];
  //Initializing Legend
  public legendSettings: Object = {
    visible: true,
    toggleVisibility: false,
    position: Browser.isDevice ? 'Bottom' : 'Right',
    height: Browser.isDevice ? '20%' : '90%',
    width: Browser.isDevice ? '60%' : '40%',
    textWrap: 'Wrap',
    maximumLabelWidth: 200,
  };
  // public title: string = Browser.isDevice ? "Browser Market Share" : '';
  public innerRadius: string = '0%';
  public startAngle: number = 40;
  public radius: string = '90%';
  //Initializing Datalabel
  public dataLabel: Object = {
    name: 'text',
    visible: false,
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
  overview: any;
  paymentStatusData: PaymentAmountByPaymentMethod;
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

  // ngOnInit(): void {
  //   this.triggerFilterData.subscribe((res) => {
  //     this.filter = res.dateFilter;
  //     this.start = res.startDate;
  //     this.end = res.endDate;
  //     this.getPaymentAmountByPaymentMethod();
  //   });
  // }

  getPaymentAmountByPaymentMethod(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(
        new GetPaymentAmountByPaymentMethod(this.invoiceOverviewRequestModel)
      )
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.paymentStatusData;
          if (this.overview) {
            this.setChartData(this.overview);
          } else {
            this.paymentStatusData = {
              series: [],
              labels: [],
            };
          }
        },
        (error) => {
          this.paymentStatusData = {
            series: [],
            labels: [],
          };
        }
      );
  }

  setChartData(data: any): void {
    this.paymentStatusData = data;
    this.chartOptions = {
      series: this.paymentStatusData.series,
      chart: {
        width: 220,
        height: 220,
        type: 'pie',
      },
      fill: {
        colors: [
          '#7B76D3',
          '#7A5295',
          '#BA5397',
          '#7B7644',
          '#7B45D3',
          '#6J76D3',
          '#BA8497',
        ],
      },
      legend: {
        position: 'right',
        horizontalAlign: 'right',
        offsetX: -230,
        offsetY: 0,
        width: 180,
        floating: true,
        markers: {
          fillColors: [
            '#7B76D3',
            '#7A5295',
            '#BA5397',
            '#7B7644',
            '#7B45D3',
            '#6J76D3',
            '#BA8497',
          ],
        },
      },
      dataLabels: {
        enabled: false,
        style: {
          fontSize: '10px',
        },
      },
      tooltip: {
        fillSeriesColor: true,
        y: {
          formatter: function (val) {
            return '£' + '&nbsp;' + val;
          },
        },
      },
      labels: this.paymentStatusData.labels,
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
