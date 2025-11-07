import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import {
  EstimateCountByStatusDataModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetEstimateCountByStatus } from '@app/core/store';
import { Store } from '@ngxs/store';
import {
  AccumulationTheme,
  IAccLoadedEventArgs,
} from '@syncfusion/ej2-angular-charts';
import { Browser } from '@syncfusion/ej2-base';

@Component({
  selector: 'app-fees-estimate-status',
  templateUrl: './fees-estimate-status.component.html',
  styleUrls: ['./fees-estimate-status.component.scss'],
})
export class FeesEstimateStatusComponent implements OnInit {
  public chartData: Object[] = [];
  //Initializing Legend
  public legendSettings: Object = {
    visible: true,
    toggleVisibility: false,
    position: Browser.isDevice ? 'Bottom' : 'Right',
    height: Browser.isDevice ? '40%' : '60%',
    width: Browser.isDevice ? '60%' : '40%',
    textWrap: 'Wrap',
    maximumLabelWidth: 200,
  };
  // public title: string = Browser.isDevice ? "Browser Market Share" : '';
  public innerRadius: string = '70%';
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
    selectedTheme = selectedTheme ?? 'Material';
    args.accumulation.theme = <AccumulationTheme>(
      (selectedTheme.charAt(0).toUpperCase() + selectedTheme.slice(1))
        .replace(/-dark/i, 'Dark')
        .replace(/contrast/i, 'Contrast')
    );
  }
  public tooltip: Object = {
    enable: true,
    format: '<span>${point.x}</span>',
    header: '',
  };

  public palette?: string[];
  overview: any;
  filter = 1;
  start: string = '';
  end: string = '';
  estimateStatusData: EstimateCountByStatusDataModel;
  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;
  @Input()
  triggerFilterData: any;
  constructor(private store: Store, public datepipe: DatePipe) {}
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
    this.triggerFilterData.subscribe((res) => {
      this.filter = res.dateFilter;
      this.start = res.startDate;
      this.end = res.endDate;
      this.getEstimateCountByStatus();
    });
  }

  getEstimateCountByStatus(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(new GetEstimateCountByStatus(this.invoiceOverviewRequestModel))
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.estimateStatusData;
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
