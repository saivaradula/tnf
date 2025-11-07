import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { AuthResolverService } from 'src/app/core/guards/auth.resolver';
import {
  BasicInfoSettingsComponent,
  ConfigSettingsComponent,
  DemoDataSettingsComponent,
  EstimatesSettingsComponent,
  InvoicesSettingsComponent,
  PreferencesSettingsComponent,
  TemplatesSettingsComponent,
} from './add-settings';
import { AddSettingsComponent } from './add-settings/add-settings.component';

const routes: Routes = [
  {
    path: '',
    component: AddSettingsComponent,
    children: [
      {
        path: 'mybusiness',
        component: BasicInfoSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'preferences',
        component: PreferencesSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'demodata',
        component: DemoDataSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'invoice',
        component: InvoicesSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'estimate',
        component: EstimatesSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'template',
        component: TemplatesSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'integration',
        component: ConfigSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SettingsRoutingModule {}
