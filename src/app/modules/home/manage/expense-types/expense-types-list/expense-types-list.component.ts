import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { ActionModel } from '@app/core/models/common/grid-action';
import { SettingsState } from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';
import {
  CommonNotificationText,
  ConfirmationType,
  ExportType,
  FilteredStatus,
  ModuleHeaderText,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  SortOrdering,
  noRecordFound,
} from 'src/app/core/enums';
import { ActionType, GridActionsText } from 'src/app/core/enums/action-type';
import { Pagination } from 'src/app/core/models/common/pagination';
import { MainListParameters } from 'src/app/core/models/common/query-params';
import { ExpenseType } from 'src/app/core/models/expense/expense-type';
import {
  CommonService,
  HighlightRow,
  NotificationService,
} from 'src/app/core/services';
import { ConfirmationBoxComponent } from 'src/app/core/shared/components';
import { CustomLoaderComponent } from 'src/app/core/shared/components/custom/custom-loader/custom-loader.component';
import { Copy, Export } from 'src/app/core/store/common/common.action';
import {
  GetExpenseTypeDetailList,
  SetDefaultExpenseTypeId,
} from 'src/app/core/store/expense-type/expense-type.action';
import { ExpenseTypeState } from 'src/app/core/store/expense-type/expense-type.state';

@Component({
  selector: 'app-expense-types-list',
  templateUrl: './expense-types-list.component.html',
  styleUrls: ['./expense-types-list.component.scss'],
})
export class ExpenseTypesListComponent implements OnInit, OnDestroy {
  listParameters: MainListParameters = new MainListParameters();
  moduleId = Modules.ExpenseType;
  moduleName = ModuleName.ExpenseType;
  moduleHeaderText = ModuleHeaderText.ExpenseTypes;
  expenseTypeList: ExpenseType[];
  gridActions: ActionModel[];
  @ViewChild(MatSort) sort: MatSort;
  ids?: Array<Guid>;
  exportType = ExportType;
  noRecordFound = noRecordFound.noRecordText;
  displayedColumns: string[] = ['expenseTypeCode', 'name', 'isArchived'];

  @Select(ExpenseTypeState.totalRecord)
  totalRecord$: Observable<number>;

  @Select(ExpenseTypeState.isDataAvailable)
  isDataAvailable$: Observable<boolean>;

  @Select(SettingsState.getSelectedMenuPermission)
  isViewPermission$: Observable<any>;

  isAllSelected = false;
  isRowHighlighted = false;

  paginationParameters: Pagination = new Pagination();
  loader = new CustomLoaderComponent();
  showGIF: boolean;
  showPagination = false;
  showPaginator = true;

  totalRecords: number;
  pageSize: number;
  pageNumber = 1;
  sortBy: string;
  prevPageSize: number;
  sortOrder: boolean;
  totalSelectedRecords = 0;

  triggerOnSearch: Subject<number> = new Subject<number>();
  defaultFilterStatus = FilteredStatus['All Status'].toString();
  highlightedRowIndex: Array<number> = [];

  statusFilter = FilteredStatus;
  commonNotificationText = CommonNotificationText;
  gridActionsText = GridActionsText;

  @ViewChildren('button') buttons: QueryList<ElementRef>;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    private notifier: NotificationService,
    public dialog: MatDialog,
    private store: Store,
    private highlightRow: HighlightRow,
    private commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {
    this.isAllSelected = false;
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
    this.highlightRow.mainListHighlighted = {
      isHighlighted: false,
      sortBy: 'createdOn',
    };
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

  getParameters(): any {
    this.spinner.show();

    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.listParameters.filter,
    };

    return queryParams;
  }

  getList(isRowHighlighted: boolean): void {
    this.store
      .dispatch(new GetExpenseTypeDetailList(this.getParameters()))
      .pipe(
        tap(() => {
          this.isRowHighlighted = isRowHighlighted;
        })
      )
      .subscribe((res) => {
        this.expenseTypeList = res.expenseType.expenseTypeList;
        this.gridActions = res.expenseType.gridActions;

        this.commonService.setButtonPermissions(this.buttons, this.gridActions);
      });
  }

  onExpenseTypeEdit(id: any): void {
    this.commonService.onEditRouting(this.moduleId, id);
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  onFilterChange(val: any): void {
    this.listParameters.filter = val;
    this.listParameters.pageNumber = 1;
    this.cancelSelectionClick();
    this.getList(false);
  }

  onDeleteClick(data?: any): void {
    this.getSelectedIds(data);
    let detailText: string = '';
    if (data === undefined) {
      detailText = `${NotificationDetails.deleteAllDetailText}`;
    } else {
      const name = data !== undefined ? data.name : '';
      detailText = `${NotificationDetails.deleteDetailText} ${name} ${NotificationDetails.questionMark}`;
    }

    if (this.ids!.length > 0) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.ids,
            type: ConfirmationType.Delete,
            moduleName: ModuleName.ExpenseType,
            moduleId: this.moduleId,
            headerText: NotificationHeader.deleteConfirmation,
            totalNumberOfRecordSelected: this.ids!.length,
            detailText: detailText,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.deSelectAll();
            const updatedTotalPages = Math.ceil(
              this.expenseTypeList.length / this.listParameters.pageSize
            );
            if (this.listParameters.pageNumber > updatedTotalPages) {
              this.listParameters.pageNumber = 1;
            }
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

  getSelectedIds(data?: any): void {
    this.ids = [];

    if (data === undefined) {
      this.expenseTypeList.forEach((x) =>
        x.isSelected
          ? this.ids!.push(x.universalId!)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.ids.push(data.universalId);
    }
  }

  copyClick(): void {
    this.getSelectedIds();

    this.store.dispatch(new Copy(this.moduleId, this.ids!)).subscribe(
      (res) => {
        if (res.common.isCopied) {
          this.notifier.success(
            NotificationHeader.success,
            NotificationTextMessage.recordCopySuccessfully
          );
          this.listParameters.sortBy = SortOrdering.createdOn;
          this.listParameters.sortOrder = false;
          this.listParameters.pageNumber = 1;
          this.cancelSelectionClick();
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

  export(format: number, isPrint: boolean, data?: any): void {
    this.getSelectedIds(data);

    if (this.expenseTypeList.length > 0) {
      this.spinner.show();
      const exportParams = {
        format,
        filter: this.listParameters.filter,
        sortBy: this.listParameters.sortBy,
        sortOrder: this.listParameters.sortOrder,
        search: this.listParameters.search,
        isPrint,
        universalIds: this.ids,
      };

      this.store.dispatch(new Export(exportParams, this.moduleId)).subscribe(
        () => {
          this.spinner.hide();
        },
        (error) => {
          this.spinner.hide();
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      );
      this.isRowHighlighted = false;
      this.cancelSelectionClick();
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  deSelectAll(): void {
    this.expenseTypeList.forEach((x) => (x.isSelected = false));
    this.pageSize = this.prevPageSize;
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
  }

  printClick(): void {
    this.export(ExportType.PDF, true);
  }

  checkRecordsArchived(isArchive: boolean): boolean {
    let returnValue = true;

    this.expenseTypeList?.every((data) => {
      if (
        this.ids?.includes(data.universalId!) &&
        data.isArchived &&
        isArchive
      ) {
        this.notifier.error(
          NotificationHeader.error,
          NotificationTextMessage.alreadyArchive
        );
        returnValue = false;
      }
      if (
        this.ids?.includes(data.universalId!) &&
        !data.isArchived &&
        !isArchive
      ) {
        this.notifier.error(
          NotificationHeader.error,
          NotificationTextMessage.alreadyRestore
        );
        returnValue = false;
      }
    });

    return returnValue;
  }

  setDetailtext(isArchive: boolean, data?: any) {
    let detailText: string = '';

    if (data === undefined) {
      if (isArchive) {
        detailText = NotificationDetails.archiveAllDetailText;
      } else {
        detailText = NotificationDetails.restoreAllDetailText;
      }
    } else {
      if (isArchive) {
        detailText = `${NotificationDetails.archiveDetailText} ${
          data !== undefined ? data.name : ''
        } ${NotificationDetails.questionMark}`;
      } else {
        detailText = `${NotificationDetails.restoreDetailText} ${
          data !== undefined ? data.name : ''
        } ${NotificationDetails.questionMark}`;
      }
    }
    return detailText;
  }

  onArchiveClick(isArchive: boolean, data?: any): void {
    this.getSelectedIds(data);

    if (this.checkRecordsArchived(isArchive)) {
      let detailText = this.setDetailtext(isArchive, data);
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.ids,
            isArchive: isArchive,
            type: ConfirmationType.Archive,
            moduleId: this.moduleId,
            moduleName: ModuleName.ExpenseType,
            headerText: isArchive
              ? NotificationHeader.archiveConfirmation
              : NotificationHeader.restoreConfirmation,
            totalNumberOfRecordSelected: this.ids!.length,
            detailText: detailText,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          this.deSelectAll();
          this.getList(false);
        });
    }
  }

  selectAll(event: any): void {
    this.expenseTypeList.forEach((x) => (x.isSelected = event.checked));
    this.showFooter();
  }

  showFooter(): void {
    this.getSelectedIds();
    this.totalSelectedRecords = this.ids!.length;
  }

  onCheckBoxSelected(event: any): void {
    this.isAllSelected = this.expenseTypeList.every(
      (item: any) => item.isSelected === true
    );
    this.showFooter();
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

  onAddClick(): void {
    this.store.dispatch(SetDefaultExpenseTypeId);
    this.commonService.onAddRouting(this.moduleId);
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
    this.deSelectAll();
  }

  getActionType(actionType: any, data: any): void {
    switch (actionType) {
      case ActionType.Edit:
        this.commonService.onEditRouting(this.moduleId, data.universalId);
        break;

      case ActionType.Delete:
        this.onDeleteClick(data);
        break;

      case ActionType.Archive:
        this.onArchiveClick(!data.isArchived, data);
        break;
    }
  }
}
