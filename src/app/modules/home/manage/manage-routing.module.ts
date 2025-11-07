import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { AuthResolverService } from 'src/app/core/guards/auth.resolver';
import { AddClientComponent } from './clients/add-client/add-client.component';
import { ClientsListComponent } from './clients/clients-list/clients-list.component';
import { AddExpenseTypeComponent } from './expense-types/add-expense-type/add-expense-type.component';
import { ExpenseTypesListComponent } from './expense-types/expense-types-list/expense-types-list.component';
import { ExportSettingsComponent } from './export-settings/export-settings.component';
import { ImportSettingsComponent } from './import-settings/import-settings.component';
import { ManageComponent } from './manage.component';
import { PermissionSettingsComponent } from './permission-settings/permission-settings.component';
import { AddTaskComponent } from './tasks/add-task/add-task.component';
import { TasksListComponent } from './tasks/tasks-list/tasks-list.component';
import { AddUserComponent } from './users/add-user/add-user.component';
import { UsersListComponent } from './users/users-list/users-list.component';

const routes: Routes = [
  {
    path: '',
    component: ManageComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'clients',
      },
      {
        path: 'clients',
        component: ClientsListComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'addClient',
        component: AddClientComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'tasks',
        component: TasksListComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'addTask',
        component: AddTaskComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'users',
        component: UsersListComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'addUser',
        component: AddUserComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'expenseTypes',
        component: ExpenseTypesListComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'addExpenseType',
        component: AddExpenseTypeComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'import',
        component: ImportSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'export',
        component: ExportSettingsComponent,
        resolve: {
          result: AuthResolverService,
        },
        canActivate: [AuthGuard],
      },
      {
        path: 'permission',
        component: PermissionSettingsComponent,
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
export class ManageRoutingModule {}
