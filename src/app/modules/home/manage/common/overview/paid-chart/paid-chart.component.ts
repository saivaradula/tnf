import { Component, Input, OnInit, ViewChild } from '@angular/core';

import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexPlotOptions,
  ApexResponsive,
  ApexTooltip,
  ApexXAxis,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  responsive: ApexResponsive[];
  xaxis: ApexXAxis;
  legend: ApexLegend;
  grid: ApexGrid;
  colors: string[];
  fill: ApexFill;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-paid-chart',
  templateUrl: './paid-chart.component.html',
  styleUrls: ['./paid-chart.component.scss'],
})
export class PaidChartComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;

  @Input()
  triggerTaskChartData: any;
  taskChartData: any = [];
  public chartOptions: Partial<ChartOptions>;

  ngOnInit(): void {
    this.triggerTaskChartData.subscribe((data) => {
      this.taskChartData = data;
      this.chartOptions = {
        series: this.taskChartData.series,
        chart: {
          height: 238,
          type: 'bar',
          toolbar: {
            show: false,
          },
        },
        fill: {
          colors: ['#7B76D3', '#F4C64D', '#F2816F', '#BA5397', '#7A5295'],
        },
        plotOptions: {
          bar: {
            columnWidth: '30%',
            distributed: true,
          },
        },
        dataLabels: {
          enabled: false,
        },
        legend: {
          show: true,
          offsetX: 0,
          offsetY: 8,
          markers: {
            fillColors: ['#7B76D3', '#F4C64D', '#F2816F', '#BA5397', '#7A5295'],
          },
        },
        grid: {
          show: false,
        },
        tooltip: {
          y: {
            formatter: function (val) {
              return '£' + '&nbsp;' + val;
            },
          },
        },
        xaxis: {
          labels: {
            show: false,
          },
          categories: this.taskChartData.categories,
        },
      };
    });
  }
}
