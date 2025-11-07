import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import {
  AuthorizedRole,
  AuthorizedRoleName,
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
import { ClientState, GetClientUsersDetails } from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { CookieService } from 'ngx-cookie-service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-client-users',
  templateUrl: './client-users.component.html',
  styleUrls: ['./client-users.component.scss'],
})
export class ClientUsersComponent implements OnInit {
  @Input() displayedClientUserColumns: any;

  commonNotificationText = CommonNotificationText;

  @Select(ClientState.getClientUsersDetails)
  clientUsersDetails$: Observable<Array<any>>;

  @Input() clientId: Guid;

  @Input() showAssignUsers: boolean;

  @Input() triggerReloadList: any;

  isAssignedToAllClients = false;
  isAllManagers = false;
  isAllRegularUsers = false;
  isUserUpdate = false;
  authorizedRole = AuthorizedRole;
  authorizedRoleName = AuthorizedRoleName;

  @ViewChild(MatSort) sort: MatSort;

  @Select(ClientState.getClientsUsersDataLength)
  clientsUsersDataLength$: Observable<number>;

  listParameters: MainListParameters = new MainListParameters();
  isAdministrativeFieldVisible =
    this.cookieService.get('isAdministrativeFieldVisible') === 'true';

  @Input() triggerDataFromHeader: Observable<any>;
  ids?: Array<Guid>;

  @Select(ClientState.totalRecordOfClientUsers)
  totalRecordOfClientUsers$: Observable<number>;

  constructor(
    private store: Store,
    private notifier: NotificationService,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog,
    public cookieService: CookieService
  ) {}

  ngOnInit(): void {
    this.checkAssignedToAllTask();
    this.setColumnDetails();

    this.triggerDataFromHeader?.subscribe((data) => {
      this.listParameters.search = data.search;
      this.clientId = data.universalId;
      this.getList();
    });

    this.triggerReloadList?.subscribe((data) => {
      this.clientId = data;
      this.getList();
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
      clientId: this.clientId,
      isUserClient: !this.showAssignUsers,
    };

    return queryParams;
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.clientId = this.store.selectSnapshot(ClientState.getClientId)!;
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
  }

  getList(): void {
    this.store
      .dispatch(new GetClientUsersDetails(this.getParamter()))
      .subscribe();
  }

  checkAssignedToAllTask() {
    this.clientUsersDetails$.subscribe((x) => {
      this.isAssignedToAllClients = x.every(
        (item: any) => item.isAssigned === true
      );
    });
  }

  isAssigned(element) {
    element.isAssigned = element.isManager || element.isRegularUser;
  }

  assignToAllClients(event: any): void {
    this.clientUsersDetails$.subscribe((x) => {
      x.forEach((x) => (x.isAssigned = event.checked));

      this.checkAssignedToAllTask();
    });
  }

  getSelectedIds(element?: any): void {
    this.ids = [];
    this.ids.push(element.universalId);
  }

  onAllDelete(): void {
    this.ids = [];

    this.clientUsersDetails$.subscribe((x) => {
      x.forEach((element) => {
        if (element.permissionId !== AuthorizedRole.Owner)
          this.ids?.push(element.universalId);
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
            moduleId: Modules.ClientUsers,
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
    this.clientUsersDetails$.subscribe((x) => {
      if (event !== null) {
        x.forEach((x) => {
          if (
            x.permissionId !== AuthorizedRole.Owner &&
            x.permissionId !== AuthorizedRole.User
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
    this.clientUsersDetails$.subscribe((x) => {
      this.isAllManagers = x.every((item: any) => item.isManager === true);
    });
  }

  onAllRegularUsersChecked(event: any): void {
    this.clientUsersDetails$.subscribe((x) => {
      if (event !== null) {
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
    this.clientUsersDetails$.subscribe((x) => {
      this.isAllRegularUsers = x.every(
        (item: any) => item.IsRegularUser === true
      );
    });
  }

  checkAssignedAllType() {
    this.clientUsersDetails$.subscribe((x) => {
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

    this.clientUsersDetails$.subscribe((x) => {
      this.isAllManagers = x.every((item: any) => item.isManager === true);
    });

    this.isAllRegularUsers = false;
    this.isAssigned(element);
  }

  onRegularUserChange(event: any, element: any) {
    event.preventDefault();

    element.isRegularUser = !element.isRegularUser;
    element.isManager = false;

    this.clientUsersDetails$.subscribe((x) => {
      this.isAllRegularUsers = x.every(
        (item: any) => item.isRegularUser === true
      );
    });

    this.isAllManagers = false;
    this.isAssigned(element);
  }

  pageChanged(pageIndex: number): void {
    this.clientId = this.store.selectSnapshot(ClientState.getClientId)!;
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

  setColumnDetails(): void {
    if (!this.isAdministrativeFieldVisible) {
      this.displayedClientUserColumns = [
        'no',
        'fullName',
        'permissionId',
        'isManager',
        'isRegularUser',
        'close',
      ];
    }
  }
}
