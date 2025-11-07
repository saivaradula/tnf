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
  selector: 'app-top-clients',
  templateUrl: './top-clients.component.html',
  styleUrls: ['./top-clients.component.scss'],
})
export class TopClientsComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  @Input()
  triggerTopWorkingClientData: any;
  topWorkingClientData: any = [];
  ngOnInit(): void {
    this.triggerTopWorkingClientData.subscribe((data) => {
      this.topWorkingClientData = data;
      let labels: string[] = [];
      this.topWorkingClientData.labels.forEach((element) => {
        labels.push(element.split('|')[0] + ':' + element.split('|')[1]);
      });
      this.chartOptions = {
        series: this.topWorkingClientData.series,
        chart: {
          width: 250,
          height: 245,
          type: 'pie',
        },
        fill: {
          colors: ['#7B76D3', '#7A5295', '#BA5397', '#F2816F', '#F4C64D'],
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
        legend: {
          position: 'right',
          horizontalAlign: 'right',
          offsetX: -400,
          offsetY: 0,
          width: 300,
          floating: true,
          markers: {
            fillColors: ['#7B76D3', '#7A5295', '#BA5397', '#F2816F', '#F4C64D'],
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
