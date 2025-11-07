import {
  Component,
  ElementRef,
  Injector,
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
import { CookieService } from 'ngx-cookie-service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subject, Subscription } from 'rxjs';
import { debounceTime, tap } from 'rxjs/operators';
import {
  AuthorizedRole,
  CommonNotificationText,
  ConfirmationType,
  ExportType,
  ModuleHeaderText,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  TabSelection,
  UserFilteredStatus,
  noRecordFound,
} from 'src/app/core/enums';
import { ActionType, GridActionsText } from 'src/app/core/enums/action-type';
import { GlobalComponent, UserModel } from 'src/app/core/models';
import { Pagination } from 'src/app/core/models/common/pagination';
import { MainListParameters } from 'src/app/core/models/common/query-params';
import {
  CommonService,
  HighlightRow,
  NotificationService,
} from 'src/app/core/services';
import { ConfirmationBoxComponent } from 'src/app/core/shared/components';
import { CustomLoaderComponent } from 'src/app/core/shared/components/custom/custom-loader/custom-loader.component';
import { Copy, Export } from 'src/app/core/store/common/common.action';
import {
  GetUserDetailList,
  InviteUser,
} from 'src/app/core/store/user/user.action';
import { UserState } from 'src/app/core/store/user/user.state';

@Component({
  selector: 'app-users-list',
  templateUrl: './users-list.component.html',
  styleUrls: ['./users-list.component.scss'],
})
export class UsersListComponent implements OnInit, OnDestroy {
  listParameters: MainListParameters = new MainListParameters();
  moduleId = Modules.Users;
  moduleName = ModuleName.Users;
  moduleHeaderText = ModuleHeaderText.Users;
  userList: UserModel[];
  gridActions: ActionModel[];
  @ViewChild(MatSort) sort: MatSort;
  ids?: Array<Guid>;
  exportType = ExportType;
  noRecordFound = noRecordFound.noRecordText;
  displayedColumns: string[] = [
    'userCode',
    'fullName',
    'email',
    'userType',
    'billableRate',
    'costRate',
    'status',
  ];

  @Select(UserState.totalRecord)
  totalRecord$: Observable<number>;

  @Select(UserState.isDataAvailable)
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
  defaultFilterStatus = UserFilteredStatus['All Status'].toString();
  highlightedRowIndex: Array<number> = [];
  searchText = '';
  statusFilter = UserFilteredStatus;
  commonNotificationText = CommonNotificationText;
  gridActionsText = GridActionsText;

  @ViewChildren('button') buttons: QueryList<ElementRef>;
  authorizedRole = AuthorizedRole;
  loggedInUserId = this.globalComponent.getLoggedInUserId();
  isAdministrativeFieldVisible =
    this.cookieService.get('isAdministrativeFieldVisible') === 'true';

  dialog: MatDialog;
  store: Store;
  highlightRow: HighlightRow;
  commonService: CommonService;
  spinner: NgxSpinnerService;

  private searchSubject = new Subject<string>();
  private searchSubscription: Subscription;

  constructor(
    private notifier: NotificationService,
    public globalComponent: GlobalComponent,
    public cookieService: CookieService,
    private injector: Injector
  ) {
    this.isAllSelected = false;
    this.dialog = this.injector.get<MatDialog>(MatDialog);
    this.store = this.injector.get<Store>(Store);
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
    this.commonService = this.injector.get<CommonService>(CommonService);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
  }

  ngOnInit(): void {
    this.highlightRecord();
    this.setDisplayedColumns();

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
      .dispatch(new GetUserDetailList(this.getParameters()))
      .pipe(
        tap(() => {
          this.isRowHighlighted = isRowHighlighted;
        })
      )
      .subscribe((res) => {
        this.userList = res.user.userList;
        this.gridActions = res.user.gridActions;

        this.commonService.setButtonPermissions(this.buttons, this.gridActions);
      });
  }

  onSearch(event: any): void {
    this.listParameters.search = event.target.value;
    this.listParameters.pageNumber = 1;
    this.searchSubject.next(event.target.value);
  }

  onFilterChange(val: any): void {
    this.listParameters.filter = +val;
    this.listParameters.pageNumber = 1;
    this.cancelSelectionClick();
    this.getList(false);
  }

  onDeleteClick(data?: any): void {
    this.getSelectedIds(data);

    if (this.checkCanDeleteArchive(false)) {
      if (this.ids!.length > 0) {
        this.openDeleteDialog(data);
      } else {
        this.notifier.error(
          NotificationHeader.error,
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
          moduleName: ModuleName.Users,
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
            this.userList.length / this.listParameters.pageSize
          );
          if (this.listParameters.pageNumber > updatedTotalPages) {
            this.listParameters.pageNumber = 1;
          }
          this.getList(false);
        }
      });
  }

  getSelectedIds(data?: any): void {
    this.ids = [];

    if (data === undefined) {
      this.userList.forEach((x) =>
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
          this.getList(false);
          this.cancelSelectionClick();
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

    if (this.userList.length > 0) {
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
    this.userList.forEach((x) => (x.isSelected = false));
    this.pageSize = this.prevPageSize;
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
  }

  printClick(): void {
    this.export(ExportType.PDF, true);
  }

  checkRecordsArchived(isArchive: boolean): boolean {
    let returnValue = true;

    this.userList?.every((data) => {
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

    if (this.checkCanDeleteArchive(true)) {
      if (this.checkRecordsArchived(isArchive)) {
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

  selectAll(event: any): void {
    this.userList.forEach((x) => (x.isSelected = event.checked));
    this.showFooter();
  }

  showFooter(): void {
    this.getSelectedIds();
    this.totalSelectedRecords = this.ids!.length;
  }

  onCheckBoxSelected(event: any): void {
    this.isAllSelected = this.userList.every(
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
    this.listParameters.pageNumber = 1;
    this.getList(false);
    this.deSelectAll();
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

  onInviteClick(ele: any): void {
    this.spinner.show();
    this.store.dispatch(new InviteUser(ele.universalId)).subscribe(
      (result) => {
        if (result.user.isSuccess) {
          this.notifier.success(
            NotificationHeader.success,
            result.user.userResponse.statusMessage
          );
          this.getList(false);
        } else {
          this.notifier.error(
            NotificationHeader.error,
            result.user.userResponse.statusMessage
          );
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
  onUserOverviewClick(id): void {
    this.commonService.onEditRouting(this.moduleId, id, TabSelection.Overview);
  }

  checkCanDeleteArchive(isArchiveClicked: boolean): boolean {
    let returnValue = true;

    this.userList?.forEach((data) => {
      if (this.ids?.includes(data.universalId!) && !data.canDelete) {
        this.notifier.error(
          NotificationHeader.error,
          isArchiveClicked
            ? NotificationTextMessage.canNotArchive
            : NotificationTextMessage.canNotDelete
        );
        returnValue = false;
      }
    });

    return returnValue;
  }

  setDisplayedColumns(): void {
    if (!this.isAdministrativeFieldVisible) {
      this.displayedColumns = this.displayedColumns.filter(
        (element) => element !== 'billableRate' && element !== 'costRate'
      );
    }
  }
}
