import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import {
  AuthorizedRole,
  CommonNotificationText,
  ConfirmationType,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import { MainListParameters } from '@app/core/models';
import { NotificationService } from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import { GetUserClientsDetails, UserState } from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-user-clients',
  templateUrl: './user-clients.component.html',
  styleUrls: ['./user-clients.component.scss'],
})
export class UserClientsComponent implements OnInit {
  @Input() displayedUserClientColumns: any;

  commonNotificationText = CommonNotificationText;

  @Select(UserState.getUserClientsDetails)
  userClientsDetails$: Observable<Array<any>>;

  @Input() userId: Guid;

  @Input() showAssignClients: boolean;

  @Input() triggerReloadList: any;

  isAssignedToAllClients = false;
  isAllManagers = false;
  isAllRegularUsers = false;
  isClientUpdate = false;
  isDisableAllManagers = false;

  authorizedRole = AuthorizedRole;

  @ViewChild(MatSort) sort: MatSort;

  @Select(UserState.getUserClientsDataLength)
  userClientsDataLength$: Observable<number>;

  @Select(UserState.totalRecordOfUserClient)
  totalRecordOfUserClient$: Observable<number>;

  listParameters: MainListParameters = new MainListParameters();

  @Input() triggerDataFromHeader: Observable<any>;
  ids?: Array<Guid>;

  constructor(
    private store: Store,
    private notifier: NotificationService,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.checkAssignedToAllClient();
    this.checkAssignedAllType();

    this.triggerDataFromHeader?.subscribe((data) => {
      this.listParameters.search = data.search;
      this.userId = data.universalId;
      this.getList();
    });

    this.triggerReloadList?.subscribe((data) => {
      this.userId = data;
      this.getList();
    });

    this.userClientsDetails$.subscribe((x) => {
      this.isDisableAllManagers = x.every(
        (item: any) => item.permissionId === AuthorizedRole.Owner || item.permissionId === AuthorizedRole.User
      );
    });
  }

  getParamter(): any {
    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.listParameters.filter,
      userId: this.userId,
      isUserClient: !this.showAssignClients,
    };

    return queryParams;
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.userId = this.store.selectSnapshot(UserState.getUserId)!;
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
  }

  getList(): void {
    this.store
      .dispatch(new GetUserClientsDetails(this.getParamter()))
      .subscribe();
  }

  checkAssignedToAllClient() {
    this.userClientsDetails$.subscribe((x) => {
      this.isAssignedToAllClients = x.every(
        (item: any) => item.isAssigned === true
      );
    });
  }

  isAssigned(element) {
    element.isAssigned = element.isManager || element.isRegularUser;
  }

  assignToAllClients(event: any): void {
    this.userClientsDetails$.subscribe((x) => {
      x.forEach((x) => (x.isAssigned = event.checked));

      this.checkAssignedToAllClient();
    });
  }

  getSelectedIds(element?: any): void {
    this.ids = [];
    this.ids.push(element.universalId);
  }

  onAllDelete(): void {
    this.ids = [];

    this.userClientsDetails$.subscribe((x) => {
      x.forEach((element) => {
        if (element.permissionId !== AuthorizedRole.Owner) {
          this.ids?.push(element.universalId);
        }
      });
    });
    this.deleteDialog();
  }

  onDelete(element: any) {
    this.spinner.hide();
    this.getSelectedIds(element);
    this.deleteDialog();
  }

  deleteDialog(): void {
    if (this.ids!.length > 0) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.ids,
            type: ConfirmationType.Delete,
            moduleId: Modules.UserClients,
            headerText: NotificationHeader.deleteConfirmation,
            totalNumberOfRecordSelected: this.ids!.length,
            detailText: NotificationDetails.deleteSelectedDetailText,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.getList();
            this.notifier.success(
              NotificationHeader.success,
              NotificationTextMessage.recordDeletedSuccessfully
            );
          }
        });
    }
  }

  onAllManagersChecked(event: any): void {
    this.userClientsDetails$.subscribe((x) => {
      if (event != null) {
        x.forEach((x) => {
          if (
            x.permissionId !== AuthorizedRole.Owner &&
            x.permissionId !== this.authorizedRole.User
          ) {
            x.isManager = event.checked;
            x.isRegularUser = event.unchecked;
          }
          this.isAssigned(x);
        });
      }
    });

    this.isAllRegularUsers = false;
    event = null;
  }

  checkAssignToAllManagers(): void {
    this.userClientsDetails$.subscribe((x) => {
      this.isAllManagers = x.every((item: any) => item.isManager === true);
    });
  }

  onAllRegularUsersChecked(event: any): void {
    this.userClientsDetails$.subscribe((x) => {
      if (event != null) {
        x.forEach((x) => {
          if (x.permissionId !== AuthorizedRole.Owner) {
            x.isRegularUser = event.checked;
            x.isManager = event.unchecked;
          }
          this.isAssigned(x);
        });
      }
    });

    this.isAllManagers = false;
    event = null;
  }

  checkAssignToAllRegularUsers(): void {
    this.userClientsDetails$.subscribe((x) => {
      this.isAllRegularUsers = x.every(
        (item: any) => item.IsRegularUser === true
      );
    });
  }

  checkAssignedAllType() {
    this.userClientsDetails$.subscribe((x) => {
      if (x.length > 0) {
        this.isAllManagers = x.every((item: any) => item.isManager === true);

        this.isAllRegularUsers = x.every(
          (item: any) => item.isRegularUser === true
        );
      }
    });
  }

  onManagerChange(event: any, element: any) {
    event.preventDefault();

    element.isManager = !element.isManager;
    element.isRegularUser = false;

    this.userClientsDetails$.subscribe((x) => {
      this.isAllManagers = x.every((item: any) => item.isManager === true);
    });

    this.isAllRegularUsers = false;
    this.isAssigned(element);
  }

  onRegularUserChange(event: any, element: any) {
    event.preventDefault();

    element.isRegularUser = !element.isRegularUser;
    element.isManager = false;

    this.userClientsDetails$.subscribe((x) => {
      this.isAllRegularUsers = x.every(
        (item: any) => item.isRegularUser === true
      );
    });

    this.isAllManagers = false;
    this.isAssigned(element);
  }

  pageChanged(pageIndex: number): void {
    this.userId = this.store.selectSnapshot(UserState.getUserId)!;
    if (this.listParameters.pageNumber !== pageIndex) {
      this.listParameters.pageNumber = pageIndex;
      this.getList();
    }
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageNumber = 1;
    this.listParameters.pageSize = val;
    this.getList();
  }
}
