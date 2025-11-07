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
  TabSelection,
} from '@app/core/enums';
import { ActionType, GridActionsText } from '@app/core/enums/action-type';
import { Client } from '@app/core/models';
import { ActionModel } from '@app/core/models/common/grid-action';
import { MainListParameters } from '@app/core/models/common/query-params';
import { CommonService, HighlightRow } from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  ClientState,
  Copy,
  Export,
  GetClientDetailList,
  SetDefaultClientId,
  SettingsState,
  TimeState,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';

@Component({
  selector: 'app-clients-list',
  templateUrl: './clients-list.component.html',
  styleUrls: ['./clients-list.component.scss'],
})
export class ClientsListComponent implements OnInit, OnDestroy {
  @ViewChild(MatSort) sort: MatSort;

  listParameters: MainListParameters = new MainListParameters();

  displayedColumns: string[] = [
    'clientCode',
    'fullName',
    'contactName',
    'email',
    'phone',
    'taskName',
    'isArchived',
  ];

  clientList: Client[];
  gridActions: ActionModel[];
  ids?: Array<Guid>;

  @Select(ClientState.totalRecord)
  totalRecord$: Observable<number>;

  @Select(ClientState.isDataAvailable)
  isDataAvailable$: Observable<boolean>;

  @Select(SettingsState.getSelectedMenuPermission)
  isViewPermission$: Observable<any>;

  isAllSelected = false;
  isRowHighlighted = false;
  showPaginator = true;

  moduleId = Modules.Clients;
  moduleName = ModuleName.Clients;
  moduleHeaderText = ModuleHeaderText.Clients;

  exportType = ExportType;
  statusFilter = FilteredStatus;
  commonNotificationText = CommonNotificationText;
  gridActionsText = GridActionsText;

  highlightedRowIndex: Array<number> = [];

  totalSelectedRecords = 0;
  defaultFilterStatus = FilteredStatus['All Status'].toString();
  isTimerRunning: boolean = false;
  runningTimerData: any;

  @ViewChildren('button') formButtons: QueryList<ElementRef>;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    private store: Store,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog,
    private highlightRow: HighlightRow,
    private commonService: CommonService
  ) {}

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

  getParamter(): any {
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
      .dispatch(new GetClientDetailList(this.getParamter()))
      .pipe(
        tap(() => {
          this.isRowHighlighted = isRowHighlighted;
        })
      )
      .subscribe((res) => {
        this.clientList = res.client.clientList;
        this.gridActions = res.client.gridActions;

        this.commonService.setButtonPermissions(
          this.formButtons,
          this.gridActions
        );
      });
  }

  onClientEdit(id: any): void {
    this.commonService.onEditRouting(this.moduleId, id);
  }

  getSelectedIds(data?: any): void {
    this.ids = [];

    if (data === undefined) {
      this.clientList.forEach((x) =>
        x.isSelected
          ? this.ids!.push(x.universalId!)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.ids.push(data.universalId);
    }
  }

  checkTimerRunning(): void {
    this.isTimerRunning =
      this.store.selectSnapshot(TimeState.isTimerRunning) ?? false;
    if (this.isTimerRunning) {
      this.runningTimerData = this.store.selectSnapshot(
        TimeState.runningTimerData
      );
    } else {
      this.runningTimerData = {};
    }
  }

  checkRunningTimerData(data?: any) {
    this.checkTimerRunning();
    let isDataMatch = false;
    if (this.isTimerRunning) {
      if (data) {
        // action on row
        if (data.universalId === this.runningTimerData?.clientId) {
          // timer running and match client
          isDataMatch = true;
        }
      } else {
        // action on bulk selection
        isDataMatch = this.ids?.includes(this.runningTimerData?.clientId)!;
      }
    }
    if (isDataMatch) {
      this.commonService.onFailure(
        NotificationTextMessage.restrictClientActionOnRunningTimer
      );
    }
    return isDataMatch;
  }

  onDeleteClick(data?: any): void {
    this.getSelectedIds(data);

    if (!this.checkRunningTimerData(data)) {
      if (this.ids!.length > 0) {
        this.openDeleteDialog(data);
      } else {
        this.commonService.onFailure(
          NotificationTextMessage.selectOneOrMoreRecordToDelete
        );
      }
    }
  }

  openDeleteDialog(data?: any): void {
    let detailText: string = '';
    if (data === undefined) {
      detailText = `${NotificationDetails.deleteAllDetailText}`;
    } else {
      const fullName = data !== undefined ? data.fullName : '';
      detailText = `${NotificationDetails.deleteDetailText} ${fullName} ${NotificationDetails.questionMark}`;
    }

    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          ids: this.ids,
          type: ConfirmationType.Delete,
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
            this.clientList.length / this.listParameters.pageSize
          );
          if (this.listParameters.pageNumber > updatedTotalPages) {
            this.listParameters.pageNumber = 1;
          }
          this.getList(false);
        }
      });
  }

  getActionType(actionType: any, data: any): void {
    switch (actionType) {
      case ActionType.Edit:
        this.commonService.onEditRouting(
          this.moduleId,
          data.universalId,
          TabSelection.Detail
        );
        break;

      case ActionType.Delete:
        this.onDeleteClick(data);
        break;

      case ActionType.Archive:
        this.onArchiveClick(!data.isArchived, data);
        break;
    }
  }

  onFilterChange(val: any): void {
    this.listParameters.filter = val;
    this.listParameters.pageNumber = 1;
    this.cancelSelectionClick();
    this.getList(false);
  }

  export(format: number, isPrint: boolean): void {
    this.getSelectedIds();

    if (this.clientList.length > 0) {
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
      this.commonService.onFailure(NotificationTextMessage.noRecordFoundText);
    }
  }

  copyClick(): void {
    this.getSelectedIds();

    this.store.dispatch(new Copy(this.moduleId, this.ids!)).subscribe(
      (res) => {
        if (res.common.isCopied) {
          this.commonService.onSuccess(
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
        this.commonService.onFailure(NotificationTextMessage.errorMessage);
      }
    );
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  deSelectAll(): void {
    this.clientList.forEach((x) => (x.isSelected = false));
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
  }

  printClick(): void {
    this.export(ExportType.PDF, true);
    this.cancelSelectionClick();
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  selectAll(event: any): void {
    this.clientList.forEach((x) => (x.isSelected = event.checked));
    this.showFooter();
  }

  checkRecordsArchived(isArchive: boolean): boolean {
    let returnValue = true;

    this.clientList?.every((data) => {
      if (
        this.ids?.includes(data.universalId!) &&
        data.isArchived &&
        isArchive
      ) {
        this.commonService.onFailure(NotificationTextMessage.alreadyArchive);
        returnValue = false;
      }
      if (
        this.ids?.includes(data.universalId!) &&
        !data.isArchived &&
        !isArchive
      ) {
        this.commonService.onFailure(NotificationTextMessage.alreadyRestore);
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
          data !== undefined ? data.fullName : ''
        } ${NotificationDetails.questionMark}`;
      } else {
        detailText = `${NotificationDetails.restoreDetailText} ${
          data !== undefined ? data.fullName : ''
        } ${NotificationDetails.questionMark}`;
      }
    }
    return detailText;
  }

  onArchiveClick(isArchive: boolean, data?: any): void {
    this.getSelectedIds(data);

    if (this.checkRecordsArchived(isArchive)) {
      if (!this.checkRunningTimerData(data)) {
        let detailText = this.setDetailtext(isArchive, data);
        this.dialog
          .open(ConfirmationBoxComponent, {
            data: {
              ids: this.ids,
              isArchive: isArchive,
              type: ConfirmationType.Archive,
              moduleId: this.moduleId,
              moduleName: ModuleName.Users,
              headerText: isArchive
                ? NotificationHeader.archiveConfirmation
                : NotificationHeader.restoreConfirmation,
              totalNumberOfRecordSelected: this.ids!.length,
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
    }
  }

  showFooter(): void {
    this.getSelectedIds();
    this.totalSelectedRecords = this.ids!.length;
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    this.isAllSelected = this.clientList.every(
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
    this.store.dispatch(SetDefaultClientId);
    this.commonService.onAddRouting(this.moduleId);
  }

  onOverviewClick(id): void {
    this.commonService.onEditRouting(this.moduleId, id, TabSelection.Overview);
  }

  sorting(sortBy: string, sortOrder: string): void {
    if (sortOrder) {
      this.listParameters.sortOrder = sortOrder === 'asc';
      this.listParameters.sortBy = sortBy;
    } else {
      this.listParameters.sortOrder = true;
      this.listParameters.sortBy = '';
    }
    this.getList(false);
    this.deSelectAll();
  }
}
