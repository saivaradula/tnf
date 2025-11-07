import { Component, Input, OnInit, ViewChild } from '@angular/core';

import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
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
  fill: ApexFill;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-workload',
  templateUrl: './workload.component.html',
  styleUrls: ['./workload.component.scss'],
})
export class WorkloadComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;
  @Input()
  triggerWorkLoadData: any;
  workLoadData: any = [];
  public chartOptions: Partial<ChartOptions>;

  ngOnInit(): void {
    this.triggerWorkLoadData?.subscribe((data) => {
      this.workLoadData = data;
      this.chartOptions = {
        series: this.workLoadData.series,
        chart: {
          type: 'bar',
          height: 210,
          stacked: true,
          toolbar: {
            show: false,
          },
        },
        plotOptions: {
          bar: {
            columnWidth: '30%',
          },
        },
        fill: {
          colors: ['#41DA73', '#F0F0F0'],
        },
        dataLabels: {
          enabled: false,
        },
        legend: {
          show: false,
          position: 'bottom',
          horizontalAlign: 'center',
          markers: {
            fillColors: ['#41DA73', '#F0F0F0'],
          },
        },
        tooltip: {
          y: {
            formatter: function (val) {
              return val + '';
            },
          },
        },
        responsive: [
          {
            breakpoint: 480,
            options: {
              legend: {
                position: 'top',
                offsetX: -10,
                offsetY: 0,
              },
            },
          },
        ],
        xaxis: {
          categories: this.workLoadData.categories,
        },
      };
    });
  }
}
