import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@app/core/guards/auth.guard';
import { AuthResolverService } from '@app/core/guards/auth.resolver';
import { AddExpenseComponent } from './add-expense/add-expense.component';
import { ExpensesListComponent } from './expenses-list/expenses-list.component';

const routes: Routes = [
  {
    path: 'expenseList',
    component: ExpensesListComponent,
    resolve: {
      result: AuthResolverService,
    },
    canActivate: [AuthGuard],
  },
  {
    path: 'addExpense',
    component: AddExpenseComponent,
    resolve: {
      result: AuthResolverService,
    },
    canActivate: [AuthGuard],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExpensesRoutingModule {}
