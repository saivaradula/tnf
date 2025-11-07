import { FlatTreeControl } from '@angular/cdk/tree';
import {
  Component,
  EventEmitter,
  Injector,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';
import {
  ActionType,
  CommonNotificationText,
  ConfirmationType,
  EstimateAction,
  EstimateFilteredStatus,
  ExportAction,
  ExportType,
  FeeStatus,
  ModuleHeaderText,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  RoutingPath,
  SortOrdering,
} from '@app/core/enums';
import {
  ConfirmationList,
  EstimateParameters,
  EstimateSummary,
  Estimates,
  MainListParameters,
  Pagination,
} from '@app/core/models';
import {
  CommonService,
  EstimatesService,
  HighlightRow,
  NotificationService,
} from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  CopyEstimates,
  EstimatesState,
  ExportEstimate,
  ExportEstimatesToPDF,
  GetEstimateDetailList,
  SetDefaultEstimateId,
  SetEstimateId,
  UpdateEstimateStatus,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';

export class ManageEstimatesModuleFlatNode extends Estimates {
  expandable: boolean;
  level: number;
}

@Component({
  selector: 'app-estimates-list',
  templateUrl: './estimates-list.component.html',
  styleUrls: ['./estimates-list.component.scss'],
})
export class EstimatesListComponent implements OnInit, OnDestroy {
  estimatesList: Estimates[];
  statusList = EstimateAction;
  confirmationList: ConfirmationList;
  estimateIds: Array<Guid>;
  isAllSelected: boolean;
  showPagination = false;
  prevPageSize: number;
  isShowDelete: boolean;
  mname = ModuleName.Estimate;
  moduleId = Modules.Estimate;
  triggerOpenEstimate: Subject<void> = new Subject<void>();

  triggerReload: Subject<void> = new Subject<void>();
  triggerOpenConfirmationBox: Subject<ConfirmationList> =
    new Subject<ConfirmationList>();

  treeControl = new FlatTreeControl<ManageEstimatesModuleFlatNode>(
    (node) => node.level,
    (node) => node.expandable
  );

  totalRecords: number;
  sortBy = '';
  sortOrder = true;
  searchText = '';
  filter = EstimateFilteredStatus['All Status'].toString();
  totalSelectedRecords = 0;
  showPaginator = true;
  exportType = ExportType;
  exportAction = ExportAction;

  paginationParameters: Pagination = new Pagination();
  isRowHighlighted = false;
  moduleName = ModuleName;
  selectedRowIndex: number = -1;
  selectedActionStatus: number;
  feeStatus = FeeStatus;
  showSendForm = false;

  triggerOnSearch: Subject<number> = new Subject<number>();
  highlightedRowIndex: Array<number> = [];
  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  estimateId = this.defaultUniversalId;
  closeMenu = false;
  previewForm = false;
  estimateSummary: EstimateSummary;
  @Output()
  readonly toggleTopList = new EventEmitter<boolean>();

  close(): void {
    this.triggerReload.next();
  }

  @Select(EstimatesState.isDataAvailable)
  isDataAvailable$: Observable<boolean>;

  @Select(EstimatesState.totalRecord)
  totalRecord$: Observable<number>;

  statusFilter = EstimateFilteredStatus;
  listParameters: MainListParameters = new MainListParameters();
  @ViewChild(MatSort) sort: MatSort;
  estimateAction = EstimateAction;

  displayedColumns: string[] = [
    'estimateNo',
    'fullName',
    'createdOn',
    'statusUpdatedOn',
    'totalAmount',
    'status',
  ];
  commonNotificationText = CommonNotificationText;
  moduleHeaderText = ModuleHeaderText.Estimates;

  estimatesService: EstimatesService;
  store: Store;
  highlightRow: HighlightRow;
  router: Router;
  dialog: MatDialog;
  notifier: NotificationService;
  spinner: NgxSpinnerService;
  commonService: CommonService;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(public injector: Injector) {
    this.estimatesService =
      this.injector.get<EstimatesService>(EstimatesService);
    this.store = this.injector.get<Store>(Store);
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
    this.dialog = this.injector.get<MatDialog>(MatDialog);
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
    this.commonService = this.injector.get<CommonService>(CommonService);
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

  onEstimateConvertToInvoice(value?: any): void {
    this.getEstimateId(value);

    this.estimatesService
      .convertEstimateToInvoice(this.estimateIds)
      .subscribe((res) => {
        if (res.length) {
          this.notifier.success(
            NotificationHeader.success,
            NotificationTextMessage.estimateConvertedInvoice
          );
        } else {
          this.notifier.error(
            NotificationHeader.error,
            NotificationTextMessage.errorMessage
          );
        }
      });
  }

  exportEstimateToPDF(value: any, action: ExportAction): void {
    this.getEstimateId(value);
    this.isRowHighlighted = false;
    this.store
      .dispatch(new ExportEstimatesToPDF(this.estimateIds, action))
      .pipe(
        tap(() => {
          if (action === ExportAction.CopyLink) {
            this.notifier.success(
              NotificationHeader.success,
              NotificationTextMessage.linkCopySuccessfully
            );
          }
        })
      )
      .subscribe();
  }

  printClick(): void {
    this.exportSelectedEstimateToPDF(ExportType.PDF, ExportAction.Print);
  }

  selectedIds(): void {
    this.estimateIds = [];

    this.estimatesList.forEach((x) =>
      x.isSelected
        ? this.estimateIds.push(x.universalId ?? this.defaultUniversalId)
        : ''
    );
  }

  copyClick(data?: any): void {
    this.spinner.show();
    this.getEstimateId(data);

    this.store.dispatch(new CopyEstimates(this.estimateIds)).subscribe(
      (result) => {
        this.spinner.hide();
        this.notifier.success(
          NotificationHeader.success,
          NotificationTextMessage.recordCopySuccessfully
        );
        setTimeout(() => {
          this.listParameters.sortBy = SortOrdering.createdOn;
          this.listParameters.sortOrder = false;
          this.listParameters.pageNumber = 1;
          this.getList(true);
        }, 0);

        this.deSelectAll();
      },
      (error) => {
        this.spinner.hide();
        this.notifier.error(
          NotificationHeader.error,
          NotificationTextMessage.errorMessage
        );
      }
    );
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  onSendEmailCloseClick(): void {
    this.showSendForm = false;
    this.estimateId = this.defaultUniversalId;
  }

  onEstimateSend(value: any): void {
    this.showSendForm = true;
    this.estimateId = value.universalId;
    this.isRowHighlighted = false;
    this.store
      .dispatch(new SetEstimateId(value.universalId ?? this.defaultUniversalId))
      .subscribe();
  }

  onEditClick(data: any): void {
    this.commonService.onEditRouting(this.moduleId, data.universalId);
  }

  getActionType(actionType: any, data: any): void {
    switch (actionType) {
      case ActionType.Preview:
        this.onEstimatePreview(data);
        break;

      case ActionType.Edit:
        this.onEditClick(data);
        break;

      case ActionType.Delete:
        this.onDeleteClick(data);
        break;

      case ActionType.Send:
        this.onEstimateSend(data);
        break;

      case ActionType.Print:
        this.exportEstimateToPDF(data, ExportAction.Print);
        break;

      case ActionType.MarkAsSent:
        this.statusChanged(FeeStatus.Sent, data);
        break;

      case ActionType.MarkAsDecline:
        this.statusChanged(FeeStatus.Declined, data);
        break;

      case ActionType.MarkAsAccepted:
        this.statusChanged(FeeStatus.Accepted, data);
        break;

      case ActionType.Copy:
        this.copyClick(data);
        break;

      case ActionType.ExportAsPdf:
        this.exportEstimateToPDF(data, ExportAction.Export);
        break;

      case ActionType.CopyLink:
        this.exportEstimateToPDF(data, ExportAction.CopyLink);
        break;
    }
  }

  statusChanged(estimateAction, data: any): void {
    this.selectedActionStatus = estimateAction;
    this.isRowHighlighted = false;
    this.updateEstimateStatus(data);
  }

  getEstimateId(data?: any): void {
    this.estimateIds = [];

    if (data === undefined) {
      this.estimatesList.forEach((x) =>
        x.isSelected
          ? this.estimateIds.push(x.universalId!)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.estimateIds.push(data.universalId);
    }
  }

  onDeleteClick(data?: any): void {
    this.getEstimateId(data);
    let detailText: string = '';
    if (data === undefined) {
      detailText = `${NotificationDetails.deleteAllDetailText}`;
    } else {
      const estimateNo = data !== undefined ? data.estimateNo : '';
      detailText = `${NotificationDetails.deleteDetailText} ${estimateNo} ${NotificationDetails.questionMark}`;
    }

    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          ids: this.estimateIds,
          type: ConfirmationType.Delete,
          moduleId: this.moduleId,
          headerText: NotificationHeader.deleteConfirmation,
          totalNumberOfRecordSelected: this.estimateIds.length,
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

  getParameter(): any {
    this.spinner.show();

    const queryParams: EstimateParameters = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: +this.filter,
    };

    return queryParams;
  }

  getList(isRowHighlighted: boolean): void {
    this.store
      .dispatch(new GetEstimateDetailList(this.getParameter()))
      .pipe(
        tap(() => {
          this.isRowHighlighted = isRowHighlighted;
        })
      )
      .subscribe((res) => {
        this.estimatesList = res.estimates.estimates;
        if (this.estimatesList.length > 0) {
          this.totalRecords =
            this.store.selectSnapshot(EstimatesState.totalRecord) ?? 0;
          this.isAllSelected = false;
        }
      });
  }

  onSelectionChange(type: number): void {
    this.isAllSelected = false;
    this.filter = type.toString();
    this.listParameters.pageNumber = 1;
    this.getList(false);
  }

  updateEstimateStatus(data: any): void {
    this.getEstimateId(data);
    this.isRowHighlighted = false;
    this.store
      .dispatch(
        new UpdateEstimateStatus(this.estimateIds, this.selectedActionStatus)
      )
      .subscribe((res) => {
        if (res.estimates.statusChanged) {
          this.notifier.success(
            NotificationHeader.success,
            NotificationTextMessage.successMessage
          );
          this.getList(false);
        } else {
          this.notifier.error(
            NotificationHeader.error,
            NotificationTextMessage.errorMessage
          );
        }
      });
  }

  allowCloseOnClickOut(): void {
    this.selectedRowIndex = -1;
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

  onEstimateDelete(data: any): void {
    this.getEstimateId(data);

    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          universalIds: this.estimateIds,
          type: ConfirmationType.Delete,
          moduleName: ModuleName.Estimate,
          headerText: NotificationHeader.deleteConfirmation,
          totalNumberOfRecordSelected: this.estimateIds.length,
          detailText:
            NotificationDetails.deleteDetailText +
            data.estimateId +
            NotificationDetails.questionMark,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        this.getList(false);
        this.deSelectAll();
      });
  }

  statusChangeClick(selectedActionStatus): void {
    this.selectedIds();

    this.store
      .dispatch(
        new UpdateEstimateStatus(this.estimateIds, selectedActionStatus)
      )
      .subscribe((res) => {
        if (res.estimates.statusChanged) {
          this.notifier.success(
            NotificationHeader.success,
            NotificationTextMessage.successMessage
          );
          this.deSelectAll();
          this.getList(false);
        } else {
          this.notifier.error(
            NotificationHeader.error,
            NotificationTextMessage.errorMessage
          );
        }
      });
  }

  deSelectAll(): void {
    this.estimatesList.forEach((x) => (x.isSelected = false));
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    this.isAllSelected = this.estimatesList.every(
      (item: any) => item.isSelected === true
    );
    this.showFooter();
  }

  showFooter(): void {
    this.selectedIds();
    this.totalSelectedRecords = this.estimateIds.length;
  }

  onEstimateEdit(value: any): void {
    this.isRowHighlighted = true;
    this.router.navigate([
      RoutingPath.addEstimate,
      {
        id: Buffer.from(value.universalId).toString('base64'),
        view: Buffer.from('false').toString('base64'),
      },
    ]);
  }

  onEstimateView(value: any): void {
    this.router.navigate([
      RoutingPath.addEstimate,
      {
        id: Buffer.from(value.universalId).toString('base64'),
        view: Buffer.from('true').toString('base64'),
      },
    ]);
  }

  export(format: number, isPrint: boolean): void {
    this.getEstimateId();
    if (this.estimatesList.length > 0) {
      this.spinner.show();
      const exportParams = {
        format,
        filter: +this.filter,
        sortBy: this.paginationParameters.sortBy,
        sortOrder: this.paginationParameters.sortOrder,
        search: this.paginationParameters.searchText,
        isPrint,
        universalIds: this.estimateIds,
      };
      this.isRowHighlighted = false;
      this.store.dispatch(new ExportEstimate(exportParams)).subscribe(
        () => {
          this.spinner.hide();
        },
        (error) => {
          this.spinner.hide();
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      );
      this.deSelectAll();
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  download(response: Blob, fileName?: string): void {
    const a = document.createElement('a');
    let navigator: any;
    navigator = window.navigator;

    if (navigator && navigator.msSaveOrOpenBlob) {
      navigator.msSaveOrOpenBlob(response, fileName);
    } else {
      a.href = URL.createObjectURL(response);
      a.download = fileName ?? '';
      a.click();
    }
  }

  selectAll(event: any): void {
    this.estimatesList.forEach((x) => (x.isSelected = event.checked));
    this.showFooter();
  }

  togglePaginator(val: any): void {
    this.showPaginator = val;
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  exportSelectedEstimateToPDF(format: ExportType, action: ExportAction): void {
    this.selectedIds();

    this.store
      .dispatch(new ExportEstimatesToPDF(this.estimateIds, action))
      .subscribe();
  }

  onAddClick(): void {
    this.commonService.onAddRouting(this.moduleId);
    this.store.dispatch(SetDefaultEstimateId);
  }

  menuToggle(): void {
    this.closeMenu = !this.closeMenu;
    this.toggleTopList.emit(this.closeMenu);
  }

  onEstimatePreview(element: any): void {
    this.previewForm = true;
    this.store
      .dispatch(
        new SetEstimateId(element.universalId ?? this.defaultUniversalId)
      )
      .subscribe();
  }

  onPreviewCloseClick(): void {
    this.getList(false);
    this.previewForm = false;
    this.showSendForm = false;
  }

  onPreviewSendClick(id): void {
    this.estimateId = id;
    this.showSendForm = true;
    this.previewForm = false;
  }
}
