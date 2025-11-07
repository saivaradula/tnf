import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NgModule,
  NO_ERRORS_SCHEMA,
} from '@angular/core';

import { AngularMaterialModule } from '@app/core/shared/angular-material/angular-material.module';
import { ComponentsModule } from '@app/core/shared/components/components.module';
import { ExpenseState } from '@app/core/store';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxsModule } from '@ngxs/store';
import { ExpenseHeaderComponent } from './expense-header/expense-header.component';
import { ExpensesListComponent } from './expenses-list/expenses-list.component';
import { ExpensesRoutingModule } from './expenses-routing.module';
import { AddExpenseComponent } from './add-expense/add-expense.component';

@NgModule({
  declarations: [
    ExpensesListComponent,
    ExpenseHeaderComponent,
    AddExpenseComponent,
  ],
  imports: [
    CommonModule,
    ExpensesRoutingModule,
    AngularMaterialModule,
    ComponentsModule,
    NgSelectModule,
    NgxsModule.forFeature([ExpenseState]),
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class ExpensesModule {}
