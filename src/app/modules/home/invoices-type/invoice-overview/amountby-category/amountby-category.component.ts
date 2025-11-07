import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import {
  InvoiceAmountByCategoryModel,
  InvoiceOverviewRequestModel,
} from '@app/core/models';
import { GetInvoiceAmountByCategory } from '@app/core/store';
import { Store } from '@ngxs/store';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexLegend,
  ApexPlotOptions,
  ApexStroke,
  ApexXAxis,
  ChartComponent,
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  legend: ApexLegend;
  stroke: ApexStroke;
  fill: ApexFill;
};

@Component({
  selector: 'app-amountby-category',
  templateUrl: './amountby-category.component.html',
  styleUrls: ['./amountby-category.component.scss'],
})
export class AmountbyCategoryComponent implements OnInit {
  @ViewChild('chart') chart: ChartComponent;
  public chartOptions: Partial<ChartOptions>;
  filter = 1;
  showCalendar = false;
  start: string = '';
  end: string = '';
  overview: Array<InvoiceAmountByCategoryModel>;

  invoiceOverviewRequestModel: InvoiceOverviewRequestModel;

  @Input()
  triggerFilterData: any;
  constructor(
    private store: Store,
    public formBuilder: FormBuilder,
    public datepipe: DatePipe
  ) {
    this.chartOptions = {
      series: [
        {
          name: 'serie',
          data: [800, 500, 500],
        },
      ],
      chart: {
        type: 'bar',
        height: 300,
        toolbar: {
          show: false,
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: '30%',
          dataLabels: {
            position: 'top',
          },
        },
      },
      fill: {
        opacity: 1,
        colors: ['#7B76D3'],
      },
      dataLabels: {
        enabled: true,
        offsetX: -6,
        style: {
          fontSize: '12px',
          colors: ['#fff'],
        },
      },
      legend: {
        show: false,
      },
      stroke: {
        show: true,
        width: 1,
        colors: ['#fff'],
      },
      xaxis: {
        categories: ['Expense', 'Services', 'Adhoc'],
      },
    };
  }

  ngOnInit(): void {
    this.triggerFilterData.subscribe((res) => {
      this.filter = res.dateFilter;
      this.start = res.startDate;
      this.end = res.endDate;
      this.getInvoiceAmountByCategory();
    });
  }

  getInvoiceAmountByCategory(): void {
    this.invoiceOverviewRequestModel = {
      dateFilter: this.filter ?? 0,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
    };
    this.store
      .dispatch(
        new GetInvoiceAmountByCategory(this.invoiceOverviewRequestModel)
      )
      .pipe()
      .subscribe(
        (res) => {
          this.overview = res.overview.invoiceAmountByCategory;
        },
        (error) => {}
      );
  }
}
