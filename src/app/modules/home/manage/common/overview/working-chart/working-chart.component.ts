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
  selector: 'app-working-chart',
  templateUrl: './working-chart.component.html',
  styleUrls: ['./working-chart.component.scss'],
})
export class WorkingChartComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  @Input()
  triggerWorkingChartData: any;
  workingChartData: any = [];

  ngOnInit(): void {
    this.triggerWorkingChartData.subscribe((data) => {
      this.workingChartData = data;
      let labels: string[] = [];
      this.workingChartData.labels.forEach((element) => {
        labels.push(element);
      });
      this.chartOptions = {
        series: this.workingChartData.series,
        chart: {
          height: 250,
          type: 'pie',
        },
        fill: {
          colors: ['#7B76D3', '#7A5295', '#BA5397', '#F2816F', '#F4C64D'],
        },
        legend: {
          position: 'right',
          horizontalAlign: 'right',
          offsetX: -40,
          offsetY: -10,
          markers: {
            fillColors: ['#7B76D3', '#7A5295', '#BA5397', '#F2816F', '#F4C64D'],
          },
        },
        tooltip: {
          y: {
            formatter: function (val) {
              return '';
            },
          },
        },
        dataLabels: {
          enabled: false,
        },
        labels: labels,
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
