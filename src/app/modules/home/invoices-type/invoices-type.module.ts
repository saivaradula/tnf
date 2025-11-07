import { CommonModule, DecimalPipe } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  NgModule,
} from '@angular/core';
import { PercentageDirective } from '@app/core/directives';
import { AngularMaterialModule } from '@app/core/shared/angular-material/angular-material.module';
import { ComponentsModule } from '@app/core/shared/components/components.module';
import {
  EstimatesState,
  InvoiceState,
  OverviewState,
  PaymentMethodState,
  RecurringInvoiceState,
  TaxesState,
} from '@app/core/store';
import { JobState } from '@app/core/store/job';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxsModule } from '@ngxs/store';
import {
  AccumulationAnnotationService,
  AccumulationChartModule,
  AccumulationDataLabelService,
  AccumulationLegendService,
  AccumulationTooltipService,
  CategoryService,
  ChartAnnotationService,
  ChartModule,
  ColumnSeriesService,
  DateTimeService,
  LegendService,
  LineSeriesService,
  PieSeriesService,
  RangeColumnSeriesService,
  ScrollBarService,
  StackingColumnSeriesService,
  TooltipService,
} from '@syncfusion/ej2-angular-charts';
import { DashboardLayoutModule } from '@syncfusion/ej2-angular-layouts';
import { NgApexchartsModule } from 'ng-apexcharts';
import { HomeModule } from '../home.module';
import { ManageModule } from '../manage/manage.module';
import { SettingsModule } from '../settings/settings.module';
import { ColumnSelectorItemComponent } from './common/column-selector-item/column-selector-item.component';
import { ColumnSelectorComponent } from './common/column-selector/column-selector.component';
import { PreviewComponent } from './common/preview/preview.component';
import { SendEmailComponent } from './common/send-email/send-email.component';
import { AddEstimateBasicInfoComponent } from './estimates/add-estimates/add-estimate-basic-info/add-estimate-basic-info.component';
import { AddEstimatesComponent } from './estimates/add-estimates/add-estimates.component';
import { EstimatesListComponent } from './estimates/estimates-list/estimates-list.component';
import { AmountbyCategoryComponent } from './invoice-overview/amountby-category/amountby-category.component';
import { BydueMonthComponent } from './invoice-overview/bydue-month/bydue-month.component';
import { ByinvoiceMonthComponent } from './invoice-overview/byinvoice-month/byinvoice-month.component';
import { EstimateStatusComponent } from './invoice-overview/estimate-status/estimate-status.component';
import { IncomeTrendComponent } from './invoice-overview/income-trend/income-trend.component';
import { InvoiceOverviewComponent } from './invoice-overview/invoice-overview.component';
import { InvoiceStatusComponent } from './invoice-overview/invoice-status/invoice-status.component';
import { PaymentMethodsComponent } from './invoice-overview/payment-methods/payment-methods.component';
import { RevenueFlowComponent } from './invoice-overview/revenue-flow/revenue-flow.component';
import { TopClientBalanceComponent } from './invoice-overview/top-client-balance/top-client-balance.component';
import { TopInvoiceAmountComponent } from './invoice-overview/top-invoice-amount/top-invoice-amount.component';
import { InvoicesTypeRoutingModule } from './invoices-type-routing.module';
import { InvoicesTypeComponent } from './invoices-type.component';
import { AddInvoicesComponent } from './invoices/add-invoices/add-invoices.component';
import { InvoiceBasicInfoComponent } from './invoices/add-invoices/invoice-basic-info/invoice-basic-info.component';
import { InvoicePaymentComponent } from './invoices/add-invoices/invoice-payment/invoice-payment.component';
import { InvoiceScheduleComponent } from './invoices/add-invoices/invoice-schedule/invoice-schedule.component';
import { RecordPaymentComponent } from './invoices/add-invoices/record-payment/record-payment.component';
import { SendReminderComponent } from './invoices/add-invoices/send-reminder/send-reminder.component';
import { InvoicesListComponent } from './invoices/invoices-list/invoices-list.component';
import { AddRecurringInvoicesComponent } from './recurring-invoices/add-recurring-invoices/add-recurring-invoices.component';
import { RecurringInvoiceBasicInfoComponent } from './recurring-invoices/add-recurring-invoices/recurring-invoice-basic-info/recurring-invoice-basic-info.component';
import { RecurringInvoiceScheduleComponent } from './recurring-invoices/add-recurring-invoices/recurring-invoice-schedule/recurring-invoice-schedule.component';
import { RecurringInvoicesListComponent } from './recurring-invoices/recurring-invoices-list/recurring-invoices-list.component';

@NgModule({
  declarations: [
    InvoicesTypeComponent,
    InvoicesListComponent,
    AddInvoicesComponent,
    InvoicePaymentComponent,
    InvoiceScheduleComponent,
    RecordPaymentComponent,
    SendReminderComponent,
    RecurringInvoicesListComponent,
    AddRecurringInvoicesComponent,
    RecurringInvoiceBasicInfoComponent,
    RecurringInvoiceScheduleComponent,
    EstimatesListComponent,
    AddEstimatesComponent,
    AddEstimateBasicInfoComponent,
    InvoiceOverviewComponent,
    ByinvoiceMonthComponent,
    BydueMonthComponent,
    AmountbyCategoryComponent,
    TopInvoiceAmountComponent,
    TopClientBalanceComponent,
    PaymentMethodsComponent,
    EstimateStatusComponent,
    InvoiceStatusComponent,
    IncomeTrendComponent,
    RevenueFlowComponent,
    InvoiceBasicInfoComponent,
    SendEmailComponent,
    PreviewComponent,
    ColumnSelectorComponent,
    ColumnSelectorItemComponent,
    PercentageDirective,
  ],
  imports: [
    CommonModule,
    InvoicesTypeRoutingModule,
    AngularMaterialModule,
    ComponentsModule,
    NgSelectModule,
    NgApexchartsModule,
    ManageModule,
    SettingsModule,
    DashboardLayoutModule,
    ChartModule,
    AccumulationChartModule,
    HomeModule,
    NgxsModule.forFeature([
      InvoiceState,
      EstimatesState,
      RecurringInvoiceState,
      JobState,
      OverviewState,
      TaxesState,
      PaymentMethodState,
    ]),
  ],
  providers: [
    DecimalPipe,
    CategoryService,
    DateTimeService,
    ScrollBarService,
    LineSeriesService,
    ColumnSeriesService,
    ChartAnnotationService,
    RangeColumnSeriesService,
    StackingColumnSeriesService,
    LegendService,
    TooltipService,
    PieSeriesService,
    AccumulationLegendService,
    AccumulationTooltipService,
    AccumulationDataLabelService,
    AccumulationAnnotationService,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class InvoicesTypeModule {}
