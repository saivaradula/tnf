import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guards/auth.guard';
import { AuthResolverService } from '@app/core/guards/auth.resolver';
import { AddEstimatesComponent } from './estimates/add-estimates/add-estimates.component';
import { EstimatesListComponent } from './estimates/estimates-list/estimates-list.component';
import { InvoiceOverviewComponent } from './invoice-overview/invoice-overview.component';
import { InvoicesTypeComponent } from './invoices-type.component';
import { AddInvoicesComponent } from './invoices/add-invoices/add-invoices.component';
import { InvoicesListComponent } from './invoices/invoices-list/invoices-list.component';
import { AddRecurringInvoicesComponent } from './recurring-invoices';
import { RecurringInvoicesListComponent } from './recurring-invoices/recurring-invoices-list/recurring-invoices-list.component';

const routes: Routes = [
  {
    path: '',
    component: InvoicesTypeComponent,
    children: [
      {
        path: 'invoiceOverview',
        component: InvoiceOverviewComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'invoices',
        component: InvoicesListComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'addInvoice',
        component: AddInvoicesComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'recurringInvoices',
        component: RecurringInvoicesListComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'addRecurringInvoice',
        component: AddRecurringInvoicesComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'estimates',
        component: EstimatesListComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'addEstimate',
        component: AddEstimatesComponent,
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
export class InvoicesTypeRoutingModule {}
