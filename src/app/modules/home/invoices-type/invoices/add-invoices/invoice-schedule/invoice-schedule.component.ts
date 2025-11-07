import { DatePipe } from '@angular/common';
import { Component, Injector, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import {
  RecurringType,
  ScheduleSubPeriod,
  ScheduleType,
} from '@app/core/enums';
import { RecurringInvoices } from '@app/core/models';
import { HighlightRow, NotificationService } from '@app/core/services';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable, Subscription } from 'rxjs';
import { MY_DATE_FORMATS } from '../invoice-basic-info/invoice-basic-info.component';

@Component({
  selector: 'app-invoice-schedule',
  templateUrl: './invoice-schedule.component.html',
  styleUrls: ['./invoice-schedule.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class InvoiceScheduleComponent implements OnInit {
  recurringInvoice: RecurringInvoices;

  weekList: string[] = [];
  monthList: string[] = [];
  dayList: any[] = [];

  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  invoiceId = this.defaultGuidValue;

  scheduleId = this.defaultGuidValue;

  scheduleForm: FormGroup;

  recurringType = RecurringType;
  scheduleSubPeriod = ScheduleSubPeriod;
  scheduleType = ScheduleType;
  scheduleSubscription: Subscription;

  @Input() triggerEditInvoiceScheduleData: Observable<any>;

  recurringTypeList: any[] = [
    {
      value: RecurringType.Never,
      name: 'Never',
    },
    {
      value: RecurringType.Daily,
      name: 'Daily',
    },
    {
      value: RecurringType.Weekly,
      name: 'Weekly',
    },
    {
      value: RecurringType.Monthly,
      name: 'Monthly',
    },
    {
      value: RecurringType.Yearly,
      name: 'Yearly',
    },
    {
      value: RecurringType.Custom,
      name: 'Custom',
    },
  ];

  scheduleSubPeriodList: any[] = [
    {
      value: ScheduleSubPeriod.Day,
      name: 'Day(s)',
    },
    {
      value: ScheduleSubPeriod.Week,
      name: 'Week(s)',
    },
    {
      value: ScheduleSubPeriod.Month,
      name: 'Month(s)',
    },
    {
      value: ScheduleSubPeriod.Year,
      name: 'Year(s)',
    },
  ];

  scheduleTypeList: any[] = [
    {
      value: ScheduleType.After,
      name: 'After',
    },
    {
      value: ScheduleType.On,
      name: 'On',
    },
    {
      value: ScheduleType.Never,
      name: 'Never',
    },
  ];

  minEndDate: Date;
  minStartDate: Date;

  highlightRow: HighlightRow;
  notifier: NotificationService;
  router: Router;
  store: Store;
  activatedRoute: ActivatedRoute;
  datepipe: DatePipe;

  constructor(
    private formBuilder: UntypedFormBuilder,
    public dialog: MatDialog,
    private injector: Injector
  ) {
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.router = this.injector.get<Router>(Router);
    this.store = this.injector.get<Store>(Store);
    this.activatedRoute = this.injector.get<ActivatedRoute>(ActivatedRoute);
    this.datepipe = this.injector.get<DatePipe>(DatePipe);

    this.minStartDate = new Date();
    this.minStartDate.setDate(this.minStartDate.getDate() + 1);
    this.minEndDate = new Date();
    this.minEndDate.setDate(this.minEndDate.getDate() + 1);
  }

  ngOnInit(): void {
    this.bindMonthList();
    this.bindWeekList();
    this.bindDayList();
    this.setForm();

    this.scheduleSubscription = this.triggerEditInvoiceScheduleData?.subscribe(
      (data) => {
        if (data) {
          this.editInvoiceSchedule(data);
        }
      }
    );
  }

  setForm(): void {
    this.scheduleForm = this.formBuilder.group({
      recurringType: new FormControl<number | null>(RecurringType.Never),
      scheduleSubPeriod: new FormControl<number | null>(ScheduleSubPeriod.Day),
      dayOfWeek: new FormControl<number | null>(1),
      dayOfMonth: new FormControl<number | null>(1),
      separationCount: new FormControl<number | null>(1),
      maxNumOfOccurrences: new FormControl<number | null>(1),
      monthOfYear: new FormControl<number | null>(1),
      startDate: new FormControl<Date | null>(
        new Date(Date.now() + 3600 * 1000 * 24)
      ),
      endDate: new FormControl<Date | null>(new Date()),
      scheduleType: new FormControl<number | null>(ScheduleType.After),
    });
  }

  editInvoiceSchedule(data): void {
    this.scheduleId = data.universalId ?? this.defaultGuidValue;
    this.scheduleForm.patchValue({
      recurringType: data.recurringTypeId ? Number(data.recurringTypeId) : 1,
      dayOfWeek: data.dayOfWeek ? Number(data.dayOfWeek) : 1,
      dayOfMonth: data.dayOfMonth ? Number(data.dayOfMonth) : 1,
      separationCount: data.separationCount ? Number(data.separationCount) : 1,
      monthOfYear: data.monthOfYear ? Number(data.monthOfYear) : 1,
      startDate: data.firstRecurrenceDate,
      endDate: data.endRecurrenceDate,
      scheduleType: data.recurringEndTypeId ?? 1,
      maxNumOfOccurrences: data.maxNumOfOccurrences ?? 1,
      scheduleSubPeriod: data.subRecurringTypeId ?? 1,
    });
  }

  bindMonthList(): void {
    this.monthList = Array.from({ length: 12 }, (e, i) => {
      return new Date(0, i + 1, 0).toLocaleDateString('en', {
        month: 'long',
      });
    });
  }

  bindWeekList(): void {
    this.weekList = Array.from({ length: 7 }, (e, i) => {
      return new Date(0, 0, i).toLocaleDateString('en', {
        weekday: 'long',
      });
    });
  }

  bindDayList(): void {
    for (let i = 1; i <= 31; i++) {
      let label = '';
      if (i === 1 || i === 21 || i === 31) {
        label = i + 'st';
      } else if (i === 2 || i === 22) {
        label = i + 'nd';
      } else if (i === 3 || i === 23) {
        label = i + 'rd';
      } else if (i >= 4) {
        label = i + 'th';
      }

      const obj = {
        value: i,
        lable: label,
      };
      this.dayList.push(obj);
    }
  }

  setMinEndDate(): void {
    if (this.scheduleForm.controls.scheduleType.value === ScheduleType.On) {
      this.minEndDate = new Date(this.scheduleForm.controls.startDate.value);
      this.minEndDate.setDate(this.minEndDate.getDate() + 1);
      this.scheduleForm.controls.endDate.setValue(this.minEndDate);
    }
  }
}
