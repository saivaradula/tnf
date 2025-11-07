import { DatePipe } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import {
  ExportType,
  FilteredStatus,
  HeaderTextForSideList,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import { FilterTypes, Pagination } from '@app/core/models';
import { NotificationService } from '@app/core/services';
import { Export, GetStartWeekAndEndWeek } from '@app/core/store';
import { Store } from '@ngxs/store';
import { tap } from 'rxjs/operators';

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-export-settings',
  templateUrl: './export-settings.component.html',
  styleUrls: ['./export-settings.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class ExportSettingsComponent implements OnInit {
  startDate = new FormControl();
  endDate = new FormControl();
  selectedFormat: any;
  filter = 0;
  calendarForm: FormGroup;
  filterTypes = FilterTypes;
  headerTextForSideList = HeaderTextForSideList;

  displayModule = [
    {
      name: HeaderTextForSideList.Clients,
      icon: 'person_outline',
      isSelected: false,
      moduleId: Modules.Clients,
    },
    {
      name: HeaderTextForSideList.Tasks,
      icon: 'list_alt',
      isSelected: false,
      moduleId: Modules.Tasks,
    },
    {
      name: HeaderTextForSideList.Users,
      icon: 'people_outline',
      isSelected: false,
      moduleId: Modules.Users,
    },
    {
      name: HeaderTextForSideList.ExpenseTypes,
      icon: 'currency_pound',
      isSelected: false,
      moduleId: Modules.ExpenseType,
    },
  ];
  exportFormatList = [
    {
      name: 'Excel',
      type: ExportType.Excel,
      icon: 'border_all',
      isSelected: false,
    },
    {
      name: 'CSV',
      type: ExportType.CSV,
      icon: 'description',
      isSelected: false,
    },
    {
      name: 'PDF',
      type: ExportType.PDF,
      icon: 'picture_as_pdf',
      isSelected: false,
    },
  ];
  start: string = '';
  end: string = '';
  paginationParameters: Pagination = new Pagination();

  @Output()
  readonly triggerExportIsDirty = new EventEmitter<any>();

  isDirty = false;
  exportForm: FormGroup;
  showCalendar = false;
  constructor(
    private store: Store,
    private notifier: NotificationService,
    private formBuilder: UntypedFormBuilder,
    private datepipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.setForm();
  }

  onCancel(): void {
    this.clearData();
  }

  lessWeek(): void {
    this.calendarForm = this.formBuilder.group({
      end: new Date(
        new Date(this.calendarForm.controls.start.value).setDate(
          new Date(this.calendarForm.controls.start.value).getDate() - 1
        )
      ),
      start: new Date(
        new Date(this.calendarForm.controls.start.value).setDate(
          new Date(this.calendarForm.controls.start.value).getDate() - 7
        )
      ),
    });

    this.startDate.setValue(this.calendarForm.controls.start.value);
    this.endDate.setValue(this.calendarForm.controls.end.value);
    this.dataChangeFromHeader();
  }

  addWeek(): void {
    this.calendarForm = this.formBuilder.group({
      start: new Date(
        new Date(this.calendarForm.controls.end.value).setDate(
          new Date(this.calendarForm.controls.end.value).getDate() + 1
        )
      ),
      end: new Date(
        new Date(this.calendarForm.controls.end.value).setDate(
          new Date(this.calendarForm.controls.end.value).getDate() + 7
        )
      ),
    });
  }

  setForm(): void {
    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
  }

  dateRangeChange(dateRangeStart: any, dateRangeEnd: any): void {
    if (dateRangeStart !== '' && dateRangeEnd !== '') {
      this.dataChangeFromHeader();
    }
  }

  dataChangeFromHeader(): void {
    this.end =
      this.filter < 9
        ? ''
        : this.datepipe.transform(
            this.calendarForm.controls.end.value,
            'yyyy-MM-dd'
          )!;
    this.start =
      this.filter < 9
        ? ''
        : this.datepipe.transform(
            this.calendarForm.controls.start.value,
            'yyyy-MM-dd'
          )!;
  }

  clearData(): void {
    this.displayModule.forEach((element) => {
      element.isSelected = false;
    });
    this.exportFormatList.forEach((element) => {
      element.isSelected = false;
    });
    this.filter = 0;
    this.showCalendar = false;
    this.start = '';
    this.end = '';
    this.setForm();
  }

  onSelectionChange(val: any): void {
    this.filter = +val;

    if (this.filter === 9) {
      this.showCalendar = true;
      this.getStartWeekAndEndWeek();
    } else {
      this.showCalendar = false;
      this.dataChangeFromHeader();
    }
  }

  isExportDirty(): void {
    this.isDirty = true;
  }

  selectModule(module): void {
    this.isExportDirty();
    this.displayModule.forEach((element) => {
      if (element.moduleId === module.moduleId) {
        element.isSelected = !element.isSelected;
      }
    });
  }

  exportFormatSelect(type): void {
    this.isExportDirty();
    this.exportFormatList.forEach((element) => {
      if (element.type === type) {
        element.isSelected = true;
        this.selectedFormat = element.type;
      } else {
        element.isSelected = false;
      }
    });
  }

  checkModuleSelection() {
    return this.displayModule.some((x) => x.isSelected);
  }

  exportModule(isPrint: boolean): void {
    const exportParams = {
      format: this.selectedFormat,
      filter: FilteredStatus['All Status'],
      sortBy: this.paginationParameters.sortBy,
      sortOrder: this.paginationParameters.sortOrder,
      search: this.paginationParameters.searchText,
      isPrint,
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
      dateFilter: this.filter,
    };

    this.displayModule.forEach((element) => {
      if (element.isSelected) {
        this.store
          .dispatch(new Export(exportParams, element.moduleId))
          .pipe(
            tap(
              (res) => {},
              (error) => {
                this.noDataFound();
              }
            )
          )
          .subscribe();
      }
    });
  }

  noDataFound(): void {
    this.notifier.error(
      NotificationHeader.error,
      NotificationTextMessage.noDataFoundDateRange
    );
  }

  exportData(isPrint: boolean): void {
    this.checkModuleSelection();
    if (this.checkModuleSelection()) {
      if (this.selectedFormat) {
        this.exportModule(isPrint);
      } else {
        this.notifier.error(
          NotificationHeader.error,
          NotificationTextMessage.fileFormateNotSelected
        );
      }
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectModuletoExportData
      );
    }
  }

  triggerDateChange(startDate: any, endDate: any): void {
    this.paginationParameters.startDate = startDate;
    this.paginationParameters.endDate = endDate;
  }

  getStartWeekAndEndWeek(): void {
    this.store.dispatch(new GetStartWeekAndEndWeek()).subscribe((res) => {
      this.startDate.setValue(
        res.setting.startWeekAndEndWeek.startDate ?? null
      );
      this.endDate.setValue(res.setting.startWeekAndEndWeek.endDate ?? null);

      this.calendarForm = this.formBuilder.group({
        start: new FormControl<Date | null>(this.startDate.value),
        end: new FormControl<Date | null>(this.endDate.value),
      });

      this.dataChangeFromHeader();
    });
  }
}
