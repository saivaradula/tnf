import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TimeMode } from '@app/core/enums';
import {
  GetSettingsData,
  GetUserOverview,
  SettingsState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subscription } from 'rxjs';
import {
  ApexAxisChartSeries,
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexXAxis,
  ApexPlotOptions,
  ApexStroke,
  ApexTitleSubtitle,
  ApexYAxis,
  ApexTooltip,
  ApexFill,
  ApexLegend,
  ApexGrid,
} from 'ng-apexcharts';
import { tap } from 'rxjs/operators';
import { Buffer } from 'buffer';
import {
  EventRenderedArgs,
  EventSettingsModel,
  PopupOpenEventArgs,
  View,
} from '@syncfusion/ej2-angular-schedule';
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

@Component({
  selector: 'app-users-overview',
  templateUrl: './users-overview.component.html',
  styleUrls: ['./users-overview.component.scss'],
})
export class UsersOverviewComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;

  monthList: string[] = [];
  monthOfYear = +new Date().getMonth() + 1;
  userId = Guid.EMPTY as unknown as Guid;
  subscriptionRouting: Subscription;
  overview: any;

  workingTodays: any = [];
  timeModeId?: number;
  timeMode = TimeMode;
  triggerWorkLoadData: BehaviorSubject<any> = new BehaviorSubject<any>({
    categories: [],
    series: [],
  });
  triggerHoursbyStatusData: BehaviorSubject<any> = new BehaviorSubject<any>({
    series: [],
    labels: [],
  });
  triggerTopWorkingClientData: BehaviorSubject<any> = new BehaviorSubject<any>({
    series: [],
    labels: [],
  });

  triggerTimeByTaskData: BehaviorSubject<any> = new BehaviorSubject<any>([]);
  overviewDetail: any = [];
  @Input()
  triggerMonthChange: any;

  public selectedDate: Date = new Date();

  public showWeekend: boolean = true;
  public currentView: View = 'Month';
  public eventSettings: EventSettingsModel = {
    dataSource: [],
  };

  constructor(private store: Store, private _Activatedroute: ActivatedRoute) {}

  ngOnInit(): void {
    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        if (params.keys.length > 0) {
          this.userId = Buffer.from(
            params.get('id')!,
            'base64'
          ).toString() as unknown as Guid;
        } else {
          this.userId = Guid.EMPTY as unknown as Guid;
          this.workingTodays = [];
          this.triggerTimeByTaskData.next([]);
          this.triggerHoursbyStatusData.next({ series: [], labels: [] });
          this.triggerWorkLoadData.next({ categories: [], series: [] });
          this.triggerTopWorkingClientData.next({ series: [], labels: [] });
        }
      }
    );
    this.getTimeMode();
    this.triggerMonthChange.subscribe((res) => {
      this.monthOfYear = res;
      this.selectedDate = new Date(new Date().getFullYear(), res - 1, 1);
      setTimeout(() => {
        this.getUserOverview();
      }, 500);
    });
    this.bindMonthList();
  }

  timeStringToFloat(time) {
    if (time) {
      const hoursMinutes = time.split(/[.:]/);
      const hours = parseInt(hoursMinutes[0], 10);
      const minutes = hoursMinutes[1] ? parseInt(hoursMinutes[1], 10) : 0;
      return hours + minutes / 60;
    } else {
      return 0.0;
    }
  }

  getTimeMode(): void {
    this.store
      .dispatch(new GetSettingsData())
      .pipe(
        tap(() => {
          this.timeModeId = this.store.selectSnapshot(
            SettingsState.getSettingData
          ).timeModel;
        })
      )
      .subscribe();
  }

  bindMonthList(): void {
    this.monthList = Array.from({ length: 12 }, (e, i) => {
      return (
        new Date(0, i + 1, 0).toLocaleDateString('en', {
          month: 'long',
        }) +
        ' ' +
        new Date().getFullYear()
      );
    });
  }

  getUserOverview(): void {
    this.store
      .dispatch(new GetUserOverview(this.userId, this.monthOfYear))
      .pipe()
      .subscribe((res) => {
        this.overview = res.user.userOverview;
        if (this.overview) {
          this.setCalenderData();
          this.workingTodays = this.overview.workingTodays;
          this.triggerTimeByTaskData.next(this.overview.tasksTimelog);
          this.triggerHoursbyStatusData.next(this.overview.hoursByStatus);
          this.triggerWorkLoadData.next(this.overview.workLoad);
          this.triggerTopWorkingClientData.next(this.overview.clients);
          this.setOverviewDetail();
        } else {
          this.workingTodays = [];
          this.triggerTimeByTaskData.next([]);
          this.triggerHoursbyStatusData.next({ series: [], labels: [] });
          this.triggerWorkLoadData.next({ categories: [], series: [] });
          this.triggerTopWorkingClientData.next({ series: [], labels: [] });
        }
      });
  }

  setOverviewDetail(): void {
    const tempSeries: any = [];
    tempSeries.push(
      {
        name: 'Total Capacity',
        data: [this.timeStringToFloat(null).toFixed(2)],
      },
      {
        name: 'Total Logged Hours <b>: ' + this.overview?.totalHours + '</b>',
        data: [this.timeStringToFloat(this.overview?.totalHours).toFixed(2)],
      },
      {
        name: 'Remaining Hours <b>: ' + this.overview?.totalRemaining + '</b>',
        data: [
          this.timeStringToFloat(this.overview?.totalRemaining).toFixed(2),
        ],
      }
    );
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
        colors: ['#CDCBF2', '#6661B8', '#E4E4E4'],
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
            return '';
          },
        },
      },
      grid: {
        show: false,
      },
      fill: {
        opacity: 1,
        colors: ['#CDCBF2', '#6661B8', '#E4E4E4'],
      },
      legend: {
        show: false,
        position: 'bottom',
        horizontalAlign: 'left',
        offsetX: 0,
      },
    };
  }

  public getEventStyles(args: any): any {
    return {
      color: args.event.dataItem.color,
    };
  }

  setCalenderData(): void {
    let temp: Object[] = [];
    this.overview.monthTimelog.forEach((element, i) => {
      let scoreColor = '';
      if (element.score === 0) {
        scoreColor = 'green';
      } else {
        scoreColor = 'red';
      }
      temp.push({
        Id: i,
        Subject: element.totalHours,
        StartTime: new Date(element.date),
        EndTime: new Date(element.date),
        CategoryColor: scoreColor,
      });
    });
    this.eventSettings = {
      dataSource: temp,
    };
  }

  onPopupOpen(args: PopupOpenEventArgs): void {
    args.cancel = true;
  }

  onEventRendered(args: EventRenderedArgs): void {
    let categoryColor: string = args.data.CategoryColor as string;
    if (!args.element || !categoryColor) {
      return;
    }
    args.element.style.backgroundColor = '#FFF';
    args.element.style.color = categoryColor;
  }
}
