import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  NgModule,
} from '@angular/core';

import { TimeService } from '@app/core/services';
import { AngularMaterialModule } from '@app/core/shared/angular-material/angular-material.module';
import { ComponentsModule } from '@app/core/shared/components/components.module';
import { TimeState, UserState } from '@app/core/store';
import { JobState } from '@app/core/store/job';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgxsModule } from '@ngxs/store';
import {
  DayService,
  MonthService,
  ScheduleModule,
  WeekService,
} from '@syncfusion/ej2-angular-schedule';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { HomeModule } from '../home.module';
import { AddTimelogComponent } from './add-timelog/add-timelog.component';
import { TimeButtonComponent } from './time-button/time-button.component';
import { TimeCalendarComponent } from './time-calendar/time-calendar.component';
import { TimeRoutingModule } from './time-routing.module';
import { TimeComponent } from './time.component';
import { TimesheetStatusComponent } from './timesheet-status/timesheet-status.component';
import { TimesheetComponent } from './timesheet/timesheet.component';

@NgModule({
  declarations: [
    TimesheetStatusComponent,
    AddTimelogComponent,
    TimesheetComponent,
    TimeButtonComponent,
    TimeComponent,
    TimeCalendarComponent,
  ],
  imports: [
    CommonModule,
    TimeRoutingModule,
    AngularMaterialModule,
    ComponentsModule,
    HomeModule,
    NgSelectModule,
    NgxsModule.forFeature([TimeState, JobState, UserState]),
    ScheduleModule,
    NgMultiSelectDropDownModule.forRoot(),
  ],
  providers: [TimeService, DayService, WeekService, MonthService],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class TimeModule {}
