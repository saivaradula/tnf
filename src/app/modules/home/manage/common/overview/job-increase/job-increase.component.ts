import { Component, ViewChild } from '@angular/core';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  stroke: ApexStroke;
  tooltip: ApexTooltip;
  legend: ApexLegend;
  grid: ApexGrid;
  fill: ApexFill;
  dataLabels: ApexDataLabels;
};

@Component({
  selector: 'app-job-increase',
  templateUrl: './job-increase.component.html',
  styleUrls: ['./job-increase.component.scss'],
})
export class JobIncreaseComponent {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;

  constructor() {
    this.chartOptions = {
      series: [
        {
          name: 'series1',
          data: [50, 40, 35, 25],
        },
      ],
      chart: {
        height: 70,
        width: '80%',
        type: 'area',
        toolbar: {
          show: false,
        },
      },
      fill: {
        colors: ['#00E396'],
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        show: false,
      },
      grid: {
        show: false,
      },
      yaxis: {
        show: false,
      },
      stroke: {
        show: true,
        colors: ['#00E396'],
        curve: 'smooth',
      },
      xaxis: {
        type: 'category',
        tooltip: {
          enabled: false,
        },
        labels: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
      },
      tooltip: {
        enabled: false,
        x: {
          format: 'dd/MM/yy HH:mm',
        },
      },
    };
  }
}
