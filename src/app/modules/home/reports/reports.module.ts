import {
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  NgModule,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReportsRoutingModule } from './reports-routing.module';
import { TimeReportComponent } from './time-report/time-report.component';
import { ReportsComponent } from './reports.component';
import { AngularMaterialModule } from '@app/core/shared/angular-material/angular-material.module';
import { ComponentsModule } from '@app/core/shared/components/components.module';
import { ExpenseReportComponent } from './expense-report/expense-report.component';
import { InvoiceReportComponent } from './invoice-report/invoice-report.component';
import { UserReportComponent } from './user-report/user-report.component';
import { NgxsModule } from '@ngxs/store';
import { ReportState } from '@app/core/store';
import { FilterComponent } from './common/filter/filter.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { JobState } from '@app/core/store/job';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

@NgModule({
  declarations: [
    ReportsComponent,
    TimeReportComponent,
    ExpenseReportComponent,
    InvoiceReportComponent,
    UserReportComponent,
    FilterComponent,
  ],
  imports: [
    CommonModule,
    AngularMaterialModule,
    ReportsRoutingModule,
    ComponentsModule,
    NgxsModule.forFeature([ReportState, JobState]),
    NgSelectModule,
    NgMultiSelectDropDownModule.forRoot(),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class ReportsModule {}
