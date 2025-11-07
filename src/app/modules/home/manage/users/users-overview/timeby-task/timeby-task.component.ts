import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ChartComponent } from 'ng-apexcharts';
import { ChartOptions } from '../users-overview.component';

@Component({
  selector: 'app-timeby-task',
  templateUrl: './timeby-task.component.html',
  styleUrls: ['./timeby-task.component.scss'],
})
export class TimebyTaskComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  tasksTimelog: any = [];
  @Input()
  triggerTimeByTaskData: any;

  ngOnInit(): void {
    this.triggerTimeByTaskData?.subscribe((data) => {
      this.tasksTimelog = data;
      let tempSeries: any = [];
      this.tasksTimelog.forEach((element, i) => {
        tempSeries.push({
          name:
            '<span>' +
            element.taskName +
            '</span> <span> ' +
            element.totalHours +
            '</span>',
          data: [this.timeStringToFloat(element.totalHours).toFixed(2)],
        });
      });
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
          colors: [
            '#AE9AE8',
            '#7B76D3',
            '#F4C64D',
            '#F2816F',
            '#BA5397',
            '#7A5295',
          ],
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
          colors: [
            '#AE9AE8',
            '#7B76D3',
            '#F4C64D',
            '#F2816F',
            '#BA5397',
            '#7A5295',
          ],
        },
        legend: {
          showForSingleSeries: true,
          position: 'bottom',
          offsetX: 0,
          offsetY: 130,
          height: 140,
          floating: true,
          markers: {
            fillColors: [
              '#AE9AE8',
              '#7B76D3',
              '#F4C64D',
              '#F2816F',
              '#BA5397',
              '#7A5295',
            ],
          },
        },
      };
    });
  }

  timeStringToFloat(time) {
    const hoursMinutes = time.split(/[.:]/);
    const hours = parseInt(hoursMinutes[0], 10);
    const minutes = hoursMinutes[1] ? parseInt(hoursMinutes[1], 10) : 0;
    return hours + minutes / 60;
  }
}
