import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NgModule,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { AngularMaterialModule } from '@app/core/shared/angular-material/angular-material.module';
import { ComponentsModule } from '@app/core/shared/components/components.module';
import {
  ClientState,
  ImportState,
  SettingsState,
  TaskState,
} from '@app/core/store';
import { JobState } from '@app/core/store/job';
import { NgxsModule } from '@ngxs/store';
import { MonthService, ScheduleModule } from '@syncfusion/ej2-angular-schedule';
import { NgApexchartsModule } from 'ng-apexcharts';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { UserState } from 'src/app/core/store/user/user.state';
import { ExpensesModule } from '../expenses/expenses.module';
import { HomeModule } from '../home.module';
import { AddClientComponent } from './clients/add-client/add-client.component';
import { ClientBasicInfoComponent } from './clients/add-client/client-basic-info/client-basic-info.component';
import { ClientInvoicesComponent } from './clients/add-client/client-invoices/client-invoices.component';
import { ClientTasksComponent } from './clients/add-client/client-tasks/client-tasks.component';
import { ClientUsersComponent } from './clients/add-client/client-users/client-users.component';
import { ClientsListComponent } from './clients/clients-list/clients-list.component';
import { AssignClientComponent } from './common/assign-client/assign-client.component';
import { AssignTasksComponent } from './common/assign-tasks/assign-tasks.component';
import { AssignUserComponent } from './common/assign-user/assign-user.component';
import { ManageExpenseListComponent } from './common/manage-expense-list/manage-expense-list.component';
import { CurrentJobsGridComponent } from './common/overview/current-jobs-grid/current-jobs-grid.component';
import { JobIncreaseComponent } from './common/overview/job-increase/job-increase.component';
import { OverviewComponent } from './common/overview/overview.component';
import { PaidChartComponent } from './common/overview/paid-chart/paid-chart.component';
import { WorkingChartComponent } from './common/overview/working-chart/working-chart.component';
import { AddExpenseTypeComponent } from './expense-types/add-expense-type/add-expense-type.component';
import { ExpenseTypesListComponent } from './expense-types/expense-types-list/expense-types-list.component';
import { ExportSettingsComponent } from './export-settings/export-settings.component';
import { ImportDetailsSettingsComponent } from './import-settings/import-details-settings/import-details-settings.component';
import { ImportSalesTeamComponent } from './import-settings/import-sales-team/import-sales-team.component';
import { ImportSettingsComponent } from './import-settings/import-settings.component';
import { ManageRoutingModule } from './manage-routing.module';
import { ManageComponent } from './manage.component';
import { PermissionSettingsComponent } from './permission-settings/permission-settings.component';
import { TaskClientsComponent } from './tasks';
import { AddTaskComponent } from './tasks/add-task/add-task.component';
import { TaskBasicInfoComponent } from './tasks/add-task/task-basic-info/task-basic-info.component';
import { TaskSubtasksComponent } from './tasks/add-task/task-subtasks/task-subtasks.component';
import { TaskUsersComponent } from './tasks/add-task/task-users/task-users.component';
import { TasksListComponent } from './tasks/tasks-list/tasks-list.component';
import { AddUserComponent } from './users/add-user/add-user.component';
import { UserBasicInfoComponent } from './users/add-user/user-basic-info/user-basic-info.component';
import { UserCapacityPermissionComponent } from './users/add-user/user-capacity-permission/user-capacity-permission.component';
import { UserClientsComponent } from './users/add-user/user-clients/user-clients.component';
import { UserExpenseComponent } from './users/add-user/user-expense/user-expense.component';
import { UserTasksComponent } from './users/add-user/user-tasks/user-tasks.component';
import { UserGrantpermissionComponent } from './users/user-grantpermission/user-grantpermission.component';
import { UserInviteComponent } from './users/user-invite/user-invite.component';
import { UserPermissionsComponent } from './users/user-permissions/user-permissions.component';
import { UsersListComponent } from './users/users-list/users-list.component';
import { HoursbyStatusComponent } from './users/users-overview/hoursby-status/hoursby-status.component';
import { TimebyTaskComponent } from './users/users-overview/timeby-task/timeby-task.component';
import { TopClientsComponent } from './users/users-overview/top-clients/top-clients.component';
import { UsersOverviewComponent } from './users/users-overview/users-overview.component';
import { WorkloadComponent } from './users/users-overview/workload/workload.component';
@NgModule({
  declarations: [
    ManageComponent,
    ClientsListComponent,
    AddClientComponent,
    TasksListComponent,
    AddTaskComponent,
    UsersListComponent,
    AddUserComponent,
    UserCapacityPermissionComponent,
    ExpenseTypesListComponent,
    AddExpenseTypeComponent,
    ClientTasksComponent,
    ClientUsersComponent,
    ClientInvoicesComponent,
    ClientBasicInfoComponent,
    TaskBasicInfoComponent,
    TaskSubtasksComponent,
    TaskUsersComponent,
    TaskClientsComponent,
    AssignTasksComponent,
    AssignUserComponent,
    AssignClientComponent,
    UserBasicInfoComponent,
    UserExpenseComponent,
    ManageExpenseListComponent,
    OverviewComponent,
    PaidChartComponent,
    WorkingChartComponent,
    CurrentJobsGridComponent,
    JobIncreaseComponent,
    UsersOverviewComponent,
    HoursbyStatusComponent,
    WorkloadComponent,
    TopClientsComponent,
    UserClientsComponent,
    UserTasksComponent,
    TimebyTaskComponent,
    UserPermissionsComponent,
    UserInviteComponent,
    UserGrantpermissionComponent,
    ImportDetailsSettingsComponent,
    ImportSalesTeamComponent,
    ImportSettingsComponent,
    ExportSettingsComponent,
    PermissionSettingsComponent,
  ],
  imports: [
    CommonModule,
    ManageRoutingModule,
    AngularMaterialModule,
    ComponentsModule,
    HomeModule,
    ExpensesModule,
    NgApexchartsModule,
    NgxsModule.forFeature([
      ClientState,
      UserState,
      SettingsState,
      TaskState,
      JobState,
      ImportState,
    ]),
    ScheduleModule,
    NgMultiSelectDropDownModule.forRoot(),
  ],
  providers: [MonthService],
  exports: [TaskClientsComponent, AddClientComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class ManageModule {}
