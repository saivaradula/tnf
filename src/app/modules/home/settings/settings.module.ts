import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NgModule,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';

import { AngularMaterialModule } from 'src/app/core/shared/angular-material/angular-material.module';
import { ComponentsModule } from 'src/app/core/shared/components/components.module';
import { AddSettingsComponent } from './add-settings/add-settings.component';
import { BasicInfoSettingsComponent } from './add-settings/basic-info-settings/basic-info-settings.component';
import { ConfigSettingsComponent } from './add-settings/config-settings/config-settings.component';
import { DemoDataSettingsComponent } from './add-settings/demo-data-settings/demo-data-settings.component';
import { ExpensesDemoDataComponent } from './add-settings/demo-data-settings/expenses-demo-data/expenses-demo-data.component';
import { FeesDemoDataComponent } from './add-settings/demo-data-settings/fees-demo-data/fees-demo-data.component';
import { ManageDemoDataComponent } from './add-settings/demo-data-settings/manage-demo-data/manage-demo-data.component';
import { TimeDemoDataComponent } from './add-settings/demo-data-settings/time-demo-data/time-demo-data.component';
import { EstimatesSettingsComponent } from './add-settings/estimates-settings/estimates-settings.component';
import { AddPaymentDueTermsComponent } from './add-settings/invoices-settings/add-payment-due-terms/add-payment-due-terms.component';
import { InvoicesSettingsComponent } from './add-settings/invoices-settings/invoices-settings.component';
import { PreferencesSettingsComponent } from './add-settings/preferences-settings/preferences-settings.component';
import { TemplatesSettingsComponent } from './add-settings/templates-settings/templates-settings.component';
import { SettingsRoutingModule } from './settings-routing.module';
import { JobsDemoDataComponent } from './add-settings/demo-data-settings/jobs-demo-data/jobs-demo-data.component';

@NgModule({
  declarations: [
    AddSettingsComponent,
    BasicInfoSettingsComponent,
    PreferencesSettingsComponent,
    DemoDataSettingsComponent,
    ManageDemoDataComponent,
    ExpensesDemoDataComponent,
    TimeDemoDataComponent,
    FeesDemoDataComponent,
    InvoicesSettingsComponent,
    EstimatesSettingsComponent,
    ConfigSettingsComponent,
    TemplatesSettingsComponent,
    AddPaymentDueTermsComponent,
    JobsDemoDataComponent,
  ],
  imports: [
    CommonModule,
    SettingsRoutingModule,
    AngularMaterialModule,
    NgSelectModule,
    ComponentsModule,
  ],
  exports: [InvoicesSettingsComponent, EstimatesSettingsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class SettingsModule {}
