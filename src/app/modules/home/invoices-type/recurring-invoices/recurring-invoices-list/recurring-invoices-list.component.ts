import {
  Component,
  Injector,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ActionType,
  CommonNotificationText,
  ConfirmationType,
  ExportAction,
  ExportType,
  ModuleHeaderText,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  RecurringInvoiceAction,
  RecurringStatus,
  RoutingPath,
  noRecordFound,
} from '@app/core/enums';
import {
  MainListParameters,
  Pagination,
  RecurringInvoiceParameters,
  RecurringInvoices,
} from '@app/core/models';
import {
  CommonService,
  HighlightRow,
  NotificationService,
} from '@app/core/services';
import {
  ConfirmationBoxComponent,
  CustomLoaderComponent,
} from '@app/core/shared/components';
import {
  ExportRecurringInvoice,
  GetRecurringInvoiceDetailList,
  RecurringInvoiceState,
  SetDefaultInvoiceId,
  UpdateRecurringInvoiceStatus,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';
@Component({
  selector: 'app-recurring-invoices-list',
  templateUrl: './recurring-invoices-list.component.html',
  styleUrls: ['./recurring-invoices-list.component.scss'],
})
export class RecurringInvoicesListComponent implements OnInit, OnDestroy {
  showPagination = false;
  sortOrder = true;
  showGIF: boolean;
  isRowHighlighted = false;
  showPaginator = true;
  addRecordForm = false;
  addReminderForm = false;
  isRecurring = false;

  pageNumber = 1;
  prevPageSize: number;
  pageSize: number;
  selectedRowIndex = -1;
  totalSelectedRecords = 0;
  sortBy = '';
  searchText = '';
  paginationParameters: Pagination = new Pagination();
  isAllSelected: boolean;

  invoiceForm: FormGroup;
  loader = new CustomLoaderComponent();
  recurringInvoiceList: RecurringInvoices[];
  totalRecords: number;
  highlightedRowIndex: Array<number> = [];
  dataSource = new MatTableDataSource();
  recurringInvoiceIds: Guid[];
  isActive = false;

  recurringInvoiceAction = RecurringInvoiceAction;
  recurringInvoiceType = RecurringInvoiceAction.All;
  exportType = ExportType;
  exportAction = ExportAction;
  noRecordFound = noRecordFound.noRecordText;

  moduleName = ModuleName;
  module = ModuleName.RecurringInvoices;
  moduleId = Modules.RecurringInvoice;

  triggerOnSearch: Subject<number> = new Subject<number>();
  triggerReload: Subject<void> = new Subject<void>();
  filter = RecurringStatus['All Status'].toString();
  statusSelection = RecurringStatus;
  displayedColumnsForRecurringInvoice: string[] = [
    'invoiceNo',
    'clientName',
    'scheduleMessage',
    'createdOn',
    'firstRecurrenceDate',
    'nextRecurrenceDate',
    'endRecurrenceDate',
    'maxNumOfOccurrences',
    'noOfRecurrence',
    'totalAmount',
    'status',
  ];

  store: Store;
  router: Router;
  highlightRow: HighlightRow;
  notify: NotificationService;
  listParameters: MainListParameters = new MainListParameters();
  commonNotificationText = CommonNotificationText;
  @ViewChild(MatSort) sort: MatSort;
  moduleHeaderText = ModuleHeaderText.RecurringInvoices;
  @Select(RecurringInvoiceState.isDataAvailable)
  isDataAvailable$: Observable<boolean>;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    private injector: Injector,
    private activatedRoute: ActivatedRoute,
    private notifier: NotificationService,
    public dialog: MatDialog,
    public spinner: NgxSpinnerService,
    private commonService: CommonService
  ) {
    this.store = this.injector.get<Store>(Store);
    this.router = this.injector.get<Router>(Router);
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
    this.notify = this.injector.get<NotificationService>(NotificationService);
  }

  ngOnInit(): void {
    this.triggerReload?.subscribe(() => {
      this.getList(false);
    });

    this.activatedRoute.paramMap.subscribe(() => {
      const currentUrl = this.activatedRoute.snapshot['_routerState'].url
        .split('/')
        .pop();
      if (currentUrl.includes('recurringInvoices')) {
        this.isRecurring = true;
      }
      if (this.highlightRow.isHighlighted) {
        this.sortBy = this.highlightRow.sortBy;
        this.sortOrder = false;
        this.getList(true);
        this.highlightRow.isHighlighted = false;
      } else {
        this.getList(false);
      }
    });

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.getList(false);
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  // ---------------------------------

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  sorting(sortBy: string, sortOrder: string): void {
    if (sortOrder) {
      this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
      this.listParameters.sortBy = sortBy;
    } else {
      this.listParameters.sortOrder = true;
      this.listParameters.sortBy = '';
    }
    this.getList(false);
  }

  onSelectionChange(recurringInvoiceType: number): void {
    this.isAllSelected = false;
    this.recurringInvoiceType = recurringInvoiceType;
    this.listParameters.pageNumber = 1;
    this.getList(false);
  }

  getActionType(actionType: any, data: any): void {
    switch (actionType) {
      case ActionType.Edit:
        this.onEditClick(data);
        break;

      case ActionType.Delete:
        this.onDeleteClick(data);
        break;

      case ActionType.End:
        this.endRecurringInvoice(data);
        break;

      case ActionType.Pause:
        this.updateRecurringInvoiceStatus(data, ActionType.Pause);
        break;

      case ActionType.Play:
        this.updateRecurringInvoiceStatus(data, ActionType.Play);
        break;
    }
  }

  onEditClick(element): void {
    let isViewMode = false;
    isViewMode =
      element.recurringStatus === RecurringInvoiceAction.Inactive ||
      element.recurringStatus === RecurringInvoiceAction.Paused;

    this.commonService.onViewRouting(
      Modules.Invoice,
      element.universalId,
      isViewMode ? 'true' : 'false'
    );
  }

  endRecurringInvoice(value?: any): void {
    this.getSelectedIds(value);

    if (this.recurringInvoiceIds.length > 0) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.recurringInvoiceIds,
            type: ConfirmationType.EndRecurringInvoice,
            moduleName: ModuleName.EndSchedule,
            totalNumberOfRecordSelected: this.recurringInvoiceIds.length,
            headerText: NotificationHeader.endConfirmation,
            detailText: NotificationDetails.endDetailText,
          },
        })
        .afterClosed()
        .subscribe(() => {
          this.totalSelectedRecords = 0;
          this.getList(false);
        });
    }
  }

  getParamter(): any {
    this.spinner.show();

    const queryParams: RecurringInvoiceParameters = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.recurringInvoiceType,
      isRecurring: this.isRecurring,
    };

    return queryParams;
  }

  getList(isRowHighlighted: boolean): void {
    this.store
      .dispatch(new GetRecurringInvoiceDetailList(this.getParamter()))
      .pipe(
        tap(() => {
          this.isRowHighlighted = isRowHighlighted;
        })
      )
      .subscribe((res) => {
        this.recurringInvoiceList = res.recurringInvoice.recurringInvoices;
        if (this.recurringInvoiceList.length > 0) {
          this.totalRecords =
            this.store.selectSnapshot(RecurringInvoiceState.totalRecord) ?? 0;
          this.isAllSelected = false;
        }
      });
  }

  // ---------------------------------

  getSortBy() {
    return this.sortBy ? this.sortBy : this.paginationParameters.sortBy;
  }

  onAddClick(): void {
    this.commonService.onAddRouting(Modules.Invoice);
    this.store.dispatch(SetDefaultInvoiceId);
  }

  pageChanged(pageIndex: number): void {
    this.listParameters.pageNumber = pageIndex;
    this.getList(false);
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageSize = val;
    this.prevPageSize = val;
    this.listParameters.pageNumber = 1;
    this.getList(false);
  }

  export(format: number, isPrint: boolean): void {
    this.getSelectedIds();
    if (this.recurringInvoiceList.length > 0) {
      this.spinner.show();
      const exportParams = {
        format,
        filter: this.recurringInvoiceType,
        sortBy: this.paginationParameters.sortBy,
        sortOrder: this.paginationParameters.sortOrder,
        search: this.paginationParameters.searchText,
        isPrint,
        isRecurring: this.isRecurring,
        universalIds: this.recurringInvoiceIds,
      };
      this.store.dispatch(new ExportRecurringInvoice(exportParams)).subscribe(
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

  getSelectedIds(data?: any): void {
    this.recurringInvoiceIds = [];

    if (data === undefined) {
      this.recurringInvoiceList.forEach((x) =>
        x.isSelected
          ? this.recurringInvoiceIds.push(
              x.universalId ?? (Guid.EMPTY as unknown as Guid)
            )
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.recurringInvoiceIds.push(data.universalId);
    }
  }

  sortRecords(sortBy: string, sortOrder: boolean): void {
    this.paginationParameters.sortBy = sortBy;
    this.paginationParameters.sortOrder = sortOrder;
    this.sortOrder = sortOrder;
    this.getList(false);
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    this.isAllSelected = this.recurringInvoiceList.every(
      (item: any) => item.isSelected === true
    );
    this.showFooter();
  }

  showFooter(): void {
    this.getSelectedIds();
    this.totalSelectedRecords = this.recurringInvoiceIds.length;
  }

  selectAll(event: any): void {
    this.recurringInvoiceList.forEach((x) => (x.isSelected = event.checked));
    this.showFooter();
  }

  onRecurringInvoiceView(value: any): void {
    this.router.navigate([
      RoutingPath.addRecurringInvoice,
      {
        id: Buffer.from(value.universalId).toString('base64'),
        view: Buffer.from('true').toString('base64'),
      },
    ]);
  }

  onRecurringInvoiceEdit(value: any): void {
    this.router.navigate([
      RoutingPath.addRecurringInvoice,
      {
        id: Buffer.from(value.universalId).toString('base64'),
        view: Buffer.from('false').toString('base64'),
      },
    ]);
  }

  getRecurringInvoiceId(data: any): void {
    this.recurringInvoiceIds = [];
    this.recurringInvoiceIds.push(data.universalId);
  }

  onButtonClick(i): void {
    this.selectedRowIndex = i;
  }

  allowCloseOnClickOut(): void {
    this.selectedRowIndex = -1;
  }

  isHighlightRow(index): boolean {
    return this.highlightedRowIndex.includes(index);
  }

  togglePaginator(val: any): void {
    this.showPaginator = val;
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  deSelectAll(): void {
    this.recurringInvoiceList.forEach((x) => (x.isSelected = false));
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
    this.pageSize = this.prevPageSize;
  }

  endRecurringInvoiceClick(): void {
    this.getSelectedIds();
    this.checkActiveSelected();

    if (!this.isActive) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            universalIds: this.recurringInvoiceIds,
            type: ConfirmationType.EndSchedule,
            moduleName: ModuleName.EndSchedule,
            totalNumberOfRecordSelected: this.recurringInvoiceIds.length,
            headerText: NotificationHeader.endConfirmation,
            detailText: NotificationDetails.endDetailText,
          },
        })
        .afterClosed()
        .subscribe(() => {
          this.totalSelectedRecords = 0;
          this.getList(false);
        });
    }
  }

  checkActiveSelected(): void {
    this.isActive = false;

    for (let id of this.recurringInvoiceIds) {
      for (let recurring of this.recurringInvoiceList) {
        if (id === recurring.universalId) {
          if (recurring.recurringStatus === RecurringInvoiceAction.Inactive) {
            this.isActive = true;
            this.notifier.error(
              NotificationHeader.error,
              NotificationTextMessage.alreadyInactive
            );
            return;
          } else {
            this.isActive = false;
          }
        }
      }
    }
  }

  deleteAllClick(): void {
    this.recurringInvoiceIds = [];

    this.recurringInvoiceList.forEach((x) =>
      x.isSelected
        ? this.recurringInvoiceIds.push(
            x.universalId ?? (Guid.EMPTY as unknown as Guid)
          )
        : (Guid.EMPTY as unknown as Guid)
    );

    if (this.recurringInvoiceIds.length > 0) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.recurringInvoiceIds,
            type: ConfirmationType.Delete,
            moduleId: this.moduleId,
            headerText: NotificationHeader.deleteConfirmation,
            detailText: NotificationDetails.deleteAllDetailText,
            totalNumberOfRecordSelected: this.recurringInvoiceIds.length,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          this.deSelectAll();
          this.getList(false);
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToDelete
      );
    }
  }

  onDeleteClick(data?: any): void {
    this.getSelectedIds(data);
    let detailText: string = '';
    if (data === undefined) {
      detailText = `${NotificationDetails.deleteAllDetailText}`;
    } else {
      const invoiceNo = data !== undefined ? data.invoiceNo : '';
      detailText = `${NotificationDetails.deleteDetailText} ${invoiceNo} ${NotificationDetails.questionMark}`;
    }

    if (this.recurringInvoiceIds.length > 0) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.recurringInvoiceIds,
            type: ConfirmationType.Delete,
            moduleId: this.moduleId,
            headerText: NotificationHeader.deleteConfirmation,
            totalNumberOfRecordSelected: this.recurringInvoiceIds.length,
            detailText: detailText,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.deSelectAll();
            this.getList(false);
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToDelete
      );
    }
  }

  updateRecurringInvoiceStatus(data, actionType: ActionType): void {
    this.getSelectedIds(data);

    if (this.recurringInvoiceIds.length > 0) {
      this.store
        .dispatch(
          new UpdateRecurringInvoiceStatus(
            this.recurringInvoiceIds,
            actionType === ActionType.Pause
              ? RecurringInvoiceAction.Paused
              : RecurringInvoiceAction.Active
          )
        )
        .pipe(
          tap((res) => {
            if (res.recurringInvoice.isRecurringInvoiceUpdated) {
              this.notifier.success(
                NotificationHeader.success,
                actionType === ActionType.Pause
                  ? NotificationTextMessage.schedulePausedSuccessfully
                  : NotificationTextMessage.scheduleResumedSuccessfully
              );
            } else {
              this.notifier.error(
                NotificationHeader.error,
                NotificationTextMessage.errorMessage
              );
            }
          })
        )
        .subscribe((result) => {
          if (result) {
            this.deSelectAll();
            this.getList(false);
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToDelete
      );
    }
  }
}
