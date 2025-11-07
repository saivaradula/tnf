import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatSort } from '@angular/material/sort';
import {
  CommonNotificationText,
  ExportType,
  InvoiceFilteredStatus,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  FilterTypes,
  InvoiceReportModel,
  MainListParameters,
  ReportExportParams,
  TimeReportParameters,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  ExportInvoiceReport,
  GetStartWeekAndEndWeek,
  InvoiceReportList,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-invoice-report',
  templateUrl: './invoice-report.component.html',
  styleUrls: ['./invoice-report.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class InvoiceReportComponent implements OnInit, OnDestroy {
  invoiceType = InvoiceFilteredStatus['All Status'].toString();
  statusFilter = InvoiceFilteredStatus;
  filterTypes = FilterTypes;
  filterSelectionId = 1;
  showCalendar = false;
  showPaginator = true;
  calendarForm: FormGroup;
  startDate = new FormControl({ value: new Date(), disabled: true });
  endDate = new FormControl({ value: new Date(), disabled: true });
  start: string = '';
  end: string = '';
  filter = 1;
  totalRecord = 0;
  isAllSelected: boolean;
  clientFilter = '0';
  pageSize: number;
  pageNumber = 1;
  groupById = '0';
  monthFilter = '0';
  listParameters: MainListParameters = new MainListParameters();
  commonNotificationText = CommonNotificationText;
  reportParameters: TimeReportParameters;
  isFilterDetailShow: boolean = false;
  module = Modules;
  @Output()
  readonly triggerClearAllFilter = new EventEmitter<any>();
  displayedColumns: string[] = [
    'id',
    'client',
    'createdDate',
    'status',
    'lastPaidOn',
    'totalInvoiceAmount',
    'totalPaidAmount',
    'totalDueAmount',
  ];
  filterData: any;
  selectedClientIds: Guid[] = [];
  selectedStatusIds: number[] = [];
  selectedClientName: string[] = [];
  selectedStatusName: string[] = [];
  @ViewChild(MatSort) sort: MatSort;
  invoiceReportList: any = Array<InvoiceReportModel>;
  exportType = ExportType;
  reportIds: Array<Guid>;
  togglePaginator(val: any): void {
    this.showPaginator = val;
  }

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    public datepipe: DatePipe,
    private notifier: NotificationService,
    public store: Store,
    public formBuilder: FormBuilder,
    private commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getInvoiceReport();

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.getInvoiceReport();
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  selectedIds(): void {
    this.reportIds = [];

    this.invoiceReportList.forEach((x) =>
      x.isSelected
        ? this.reportIds.push(x.invoiceId!)
        : (Guid.EMPTY as unknown as Guid)
    );
  }

  export(format: number, isPrint: boolean): void {
    this.selectedIds();

    if (this.invoiceReportList.length > 0) {
      this.spinner.show();
      const exportParams: ReportExportParams = {
        format,
        isPrint,
        universalIds: this.reportIds,
        startDate:
          this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
        endDate:
          this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
        filter: this.filter ?? 1,
        sortBy: this.listParameters.sortBy,
        sortOrder: this.listParameters.sortOrder,
        search: this.listParameters.search,
        clientIds: this.selectedClientIds,
        listStatus: this.selectedStatusIds,
      };

      this.store.dispatch(new ExportInvoiceReport(exportParams)).subscribe(
        () => {
          this.spinner.hide();
        },
        (error) => {
          this.spinner.hide();
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      );
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  clearAllFilter(): void {
    this.initDataVar();
    if (this.filterData) {
      this.filterData.selectedClientItems = [];
      this.filterData.selectedStatusItems = [];
    }
    this.triggerClearAllFilter.emit();
    this.getInvoiceReport();
    this.isFilterDetailShow = false;
  }

  filterApply(filterData: any): void {
    this.filterData = filterData;

    this.initDataVar();

    this.filterData.selectedClientItems?.forEach((element) => {
      this.selectedClientName.push(element.name);
      this.selectedClientIds.push(element.universalId);
    });

    this.filterData.selectedStatusItems?.forEach((element) => {
      this.selectedStatusName.push(element.name);
      this.selectedStatusIds.push(element.universalId);
    });
    this.isFilterDetailShow = filterData.isDetailShow;
    this.getInvoiceReport();
  }

  filterDetailShowHide(): void {
    this.isFilterDetailShow = !this.isFilterDetailShow;
  }

  initDataVar(): void {
    this.selectedClientIds = [];
    this.selectedClientName = [];
    this.selectedStatusIds = [];
    this.selectedStatusName = [];
  }

  getParameter(): any {
    this.spinner.show();

    this.reportParameters = {
      startDate:
        this.datepipe.transform(this.start, 'yyyy-MM-dd')?.toString() ?? '',
      endDate:
        this.datepipe.transform(this.end, 'yyyy-MM-dd')?.toString() ?? '',
      filter: this.filter ?? 1,
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      // status: +this.invoiceType,
      clientIds: this.selectedClientIds,
      listStatus: this.selectedStatusIds,
    };
    return this.reportParameters;
  }

  getInvoiceReport(): void {
    this.store
      .dispatch(new InvoiceReportList(this.getParameter()))
      .pipe(
        tap((res) => {
          this.isAllSelected = false;
          if (res.report.invoiceReport) {
            this.invoiceReportList = res.report.invoiceReport;
            if (this.invoiceReportList.length > 0) {
              this.totalRecord = this.invoiceReportList[0].totalItemCount;
            } else {
              this.totalRecord = 0;
            }
          } else {
            this.totalRecord = 0;
          }
        })
      )
      .subscribe();
  }

  setForm(): void {
    this.calendarForm = this.formBuilder.group({
      start: new FormControl<string | null>(''),
      end: new FormControl<string | null>(''),
    });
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
    this.dataChangeFromHeader();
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

    this.getInvoiceReport();
  }

  dateRangeChange(dateRangeStart: any, dateRangeEnd: any): void {
    if (dateRangeStart !== '' && dateRangeEnd !== '') {
      this.dataChangeFromHeader();
    }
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

  onFilterSelectionChange(val: any): void {
    this.invoiceType = val;
    this.getInvoiceReport();
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getInvoiceReport();
  }

  selectAll(event: any): void {
    this.invoiceReportList.forEach((x) => (x.isSelected = event.checked));
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    this.isAllSelected = this.invoiceReportList.every(
      (item: any) => item.isSelected === true
    );
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  pageChanged(pageIndex: number): void {
    if (this.listParameters.pageNumber !== pageIndex) {
      this.listParameters.pageNumber = pageIndex;
      this.getInvoiceReport();
    }
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageNumber = 1;
    this.listParameters.pageSize = val;
    this.getInvoiceReport();
  }
}
