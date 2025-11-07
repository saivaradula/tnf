import { Component, Input, OnInit, ViewChild } from '@angular/core';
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
  selector: 'app-hoursby-status',
  templateUrl: './hoursby-status.component.html',
  styleUrls: ['./hoursby-status.component.scss'],
})
export class HoursbyStatusComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  @Input()
  triggerHoursbyStatusData: any;
  hoursByStatus: any = [];

  ngOnInit(): void {
    this.triggerHoursbyStatusData?.subscribe((data) => {
      this.hoursByStatus = data;
      this.chartOptions = {
        series: this.hoursByStatus.series,
        chart: {
          width: 250,
          height: 250,
          type: 'pie',
        },
        fill: {
          colors: ['#7B76D3', '#BA5397', '#F4C64D', '#F2816F'],
        },
        legend: {
          position: 'right',
          horizontalAlign: 'right',
          offsetX: -380,
          offsetY: 0,
          width: 300,
          floating: true,
          markers: {
            fillColors: ['#7B76D3', '#BA5397', '#F4C64D', '#F2816F'],
          },
        },
        dataLabels: {
          enabled: false,
        },
        tooltip: {
          enabled: true,
          fillSeriesColor: true,
          y: {
            formatter: function (val) {
              return '';
            },
          },
        },
        labels: this.hoursByStatus.labels,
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
    });
  }
}
