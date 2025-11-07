import {
  Component,
  Injector,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import {
  ActionType,
  CommonNotificationText,
  ConfirmationType,
  ExportAction,
  ExportType,
  InvoiceAction,
  InvoiceFilteredStatus,
  ModuleHeaderText,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  SortOrdering,
} from '@app/core/enums';
import {
  InvoiceParameters,
  Invoices,
  MainListParameters,
} from '@app/core/models';
import {
  CommonService,
  HighlightRow,
  NotificationService,
} from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  Copy,
  ExportInvoice,
  GetInvoiceDetailList,
  InvoiceState,
  SetDefaultInvoiceId,
  SetInvoiceId,
  UpdateInvoiceStatus,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';

@Component({
  selector: 'app-invoices-list',
  templateUrl: './invoices-list.component.html',
  styleUrls: ['./invoices-list.component.scss'],
})
export class InvoicesListComponent implements OnInit, OnDestroy {
  listParameters: MainListParameters = new MainListParameters();
  invoiceList: Invoices[];
  ids: Array<Guid>;
  moduleHeaderText = ModuleHeaderText.Invoices;
  moduleId = Modules.Invoice;
  commonNotificationText = CommonNotificationText;

  invoiceForm: FormGroup;
  showPaginator = true;
  invoiceAction = InvoiceAction;
  exportType = ExportType;
  exportAction = ExportAction;
  totalSelectedRecords = 0;

  isAllSelected: boolean;
  isRowHighlighted = false;
  statusFilter = InvoiceFilteredStatus;
  invoiceType = InvoiceFilteredStatus['All Status'].toString();
  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  highlightRow: HighlightRow;
  router: Router;
  notify: NotificationService;
  store: Store;

  displayedColumns: string[] = [
    'invoiceNo',
    'clientFullName',
    'invoiceDate',
    'dueDays',
    'dueDate',
    'totalAmount',
    'dueAmmount',
    'lastRecievedDate',
    'lastSentOn',
    'status',
  ];

  @ViewChild(MatSort) sort: MatSort;

  @Select(InvoiceState.totalRecord)
  totalRecord$: Observable<number>;

  @Select(InvoiceState.isDataAvailable)
  isDataAvailable$: Observable<boolean>;
  previewForm = false;
  showSendForm = false;
  showRecordForm = false;
  invoiceId = this.defaultGuidValue;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    public dialog: MatDialog,
    public formBuilder: FormBuilder,
    private injector: Injector,
    private spinner: NgxSpinnerService,
    private notifier: NotificationService,
    private commonService: CommonService
  ) {
    this.store = this.injector.get<Store>(Store);
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
    this.router = this.injector.get<Router>(Router);
    this.notify = this.injector.get<NotificationService>(NotificationService);
  }

  ngOnInit(): void {
    this.highlightRecord();

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(900))
      .subscribe(() => {
        this.getList(false);
      });
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
  }

  highlightRecord(): void {
    if (this.highlightRow.mainListHighlighted.moduleId === this.moduleId) {
      this.listParameters.sortBy = this.highlightRow.mainListHighlighted.sortBy;
      this.listParameters.sortOrder = false;
      this.getList(true);
    } else {
      this.getList(false);
    }
  }

  getParamter(): any {
    this.spinner.show();

    const queryParams: InvoiceParameters = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: +this.invoiceType,
    };

    return queryParams;
  }

  getList(isRowHighlighted: boolean): void {
    this.store
      .dispatch(new GetInvoiceDetailList(this.getParamter()))
      .pipe(
        tap(() => {
          this.isRowHighlighted = isRowHighlighted;
        })
      )
      .subscribe((res) => {
        this.invoiceList = res.invoice.invoiceList;
      });
  }

  onAddClick(): void {
    this.commonService.onAddRouting(this.moduleId);
    this.store.dispatch(SetDefaultInvoiceId);
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  onSelectionChange(invoiceType: string): void {
    this.isAllSelected = false;
    this.invoiceType = invoiceType;
    this.listParameters.pageNumber = 1;
    this.getList(false);
  }

  pageChanged(pageIndex: number): void {
    if (this.listParameters.pageNumber !== pageIndex) {
      this.listParameters.pageNumber = pageIndex;
      this.getList(false);
    }
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageNumber = 1;
    this.listParameters.pageSize = val;
    this.getList(false);
  }

  togglePaginator(val: any): void {
    this.showPaginator = val;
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

  selectAll(event: any): void {
    this.invoiceList.forEach((x) => (x.isSelected = event.checked));
    this.showFooter();
  }

  showFooter(): void {
    this.getSelectedIds();
    this.totalSelectedRecords = this.ids.length;
  }

  getSelectedIds(data?: any): void {
    this.ids = [];

    if (data === undefined) {
      this.invoiceList.forEach((x) =>
        x.isSelected
          ? this.ids.push(x.universalId!)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.ids.push(data.universalId);
    }
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    this.isAllSelected = this.invoiceList.every(
      (item: any) => item.isSelected === true
    );

    this.showFooter();
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  deSelectAll(): void {
    this.invoiceList.forEach((x) => (x.isSelected = false));
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
  }

  // printClick(): void {
  //   this.export(ExportType.PDF, true);
  //   this.cancelSelectionClick();
  // }

  markAsSentClick(): void {
    this.getSelectedIds();

    if (this.ids.length > 0) {
      this.store
        .dispatch(new UpdateInvoiceStatus(this.ids, InvoiceAction.Sent))
        .subscribe(() => {
          this.notifier.success(
            'success',
            NotificationTextMessage.markAsSentSuccessfully
          );
          this.totalSelectedRecords = 0;
          this.getList(false);
          this.deSelectAll();
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToMarkAsSent
      );
    }
  }

  markAsPaidClick(): void {
    this.getSelectedIds();

    if (this.ids.length > 0) {
      this.store
        .dispatch(new UpdateInvoiceStatus(this.ids, InvoiceAction.Paid))
        .subscribe(() => {
          this.notifier.success(
            'success',
            NotificationTextMessage.markAsPaidSuccessfully
          );
          this.totalSelectedRecords = 0;
          this.getList(false);
          this.deSelectAll();
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToMarkAsPaid
      );
    }
  }

  onInvoiceSend(element: any): void {
    this.showSendForm = true;
    this.invoiceId = element.universalId;
    this.store
      .dispatch(new SetInvoiceId(element.universalId ?? this.defaultGuidValue))
      .subscribe();
  }

  onSendEmailCloseClick(): void {
    this.showSendForm = false;
  }

  onInvoicePreview(element: any): void {
    this.previewForm = true;
    this.store
      .dispatch(new SetInvoiceId(element.universalId ?? this.defaultGuidValue))
      .subscribe();
  }

  getActionType(actionType: any, data: any): void {
    switch (actionType) {
      case ActionType.Preview:
        this.onInvoicePreview(data);
        break;

      case ActionType.Edit:
        this.onEditClick(data);
        break;

      case ActionType.Delete:
        this.onDeleteClick(data);
        break;

      case ActionType.Send:
        this.onInvoiceSend(data);
        break;

      case ActionType.Export:
        this.export(ExportType.PDF, false, data);
        break;

      case ActionType.Print:
        this.printClick();
        break;

      case ActionType.Copy:
        this.copyClick(data);
        break;

      case ActionType.CopyLink:
        this.export(ExportType.PDF, false, data, true);
        break;

      case ActionType.Payment:
        this.onRecordPayment(data);
        break;
    }
  }

  export(
    format: number,
    isPrint?: boolean,
    data?: any,
    isCopy?: boolean
  ): void {
    this.getSelectedIds(data);

    if (this.invoiceList.length > 0) {
      this.spinner.show();
      const exportParams = {
        format,
        filter: this.listParameters.filter,
        sortBy: this.listParameters.sortBy,
        sortOrder: this.listParameters.sortOrder,
        search: this.listParameters.search,
        isPrint,
        universalIds: this.ids,
        isCopy,
      };

      this.store.dispatch(new ExportInvoice(exportParams)).subscribe(
        (res) => {
          this.spinner.hide();
          if (res && isCopy) {
            this.notifier.success(
              NotificationHeader.success,
              NotificationTextMessage.linkCopySuccessfully
            );
          }
          this.isRowHighlighted = false;
        },
        (error) => {
          this.spinner.hide();
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      );
      this.cancelSelectionClick();
    } else {
      this.commonService.onFailure(NotificationTextMessage.noRecordFoundText);
    }
  }

  printClick(data?: any): void {
    this.export(ExportType.PDF, true, data);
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

    if (this.ids.length > 0) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.ids,
            type: ConfirmationType.Delete,
            moduleId: this.moduleId,
            headerText: NotificationHeader.deleteConfirmation,
            totalNumberOfRecordSelected: this.ids.length,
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

  copyClick(data?: any): void {
    this.getSelectedIds(data);

    this.store.dispatch(new Copy(this.moduleId, this.ids)).subscribe(
      (res) => {
        if (res.common.isCopied) {
          this.notifier.success(
            NotificationHeader.success,
            NotificationTextMessage.recordCopySuccessfully
          );
          this.listParameters.sortBy = SortOrdering.createdOn;
          this.listParameters.sortOrder = false;
          this.listParameters.pageNumber = 1;
          this.isRowHighlighted = false;
          this.deSelectAll();
          this.getList(true);
        }
      },
      (error) => {
        this.notifier.error(
          NotificationHeader.error,
          NotificationTextMessage.errorMessage
        );
      }
    );
  }

  onArchiveClick(isArchive: boolean, data?: any): void {}

  onEditClick(data: any): void {
    let isViewMode = false;
    isViewMode =
      data.status === InvoiceFilteredStatus['Partially Paid'] ||
      data.status === InvoiceFilteredStatus['Paid'];

    this.commonService.onViewRouting(
      this.moduleId,
      data.universalId,
      isViewMode ? 'true' : 'false'
    );
  }

  onPreviewCloseClick(): void {
    this.getList(false);
    this.previewForm = false;
    this.showSendForm = false;
  }

  onPreviewSendClick(id): void {
    this.invoiceId = id;
    this.showSendForm = true;
    this.previewForm = false;
  }

  onRecordPayment(element): void {
    this.showRecordForm = true;
    this.invoiceId = element.universalId;
    this.store
      .dispatch(new SetInvoiceId(element.invoiceId ?? this.defaultGuidValue))
      .subscribe();
  }

  onRecordPaymentCloseClick(): void {
    this.showRecordForm = false;
    this.getList(false);
  }
}
