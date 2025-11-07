import { Component, Input, ViewChild } from '@angular/core';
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
import { GetTaskUsersDetails, TaskState } from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { CookieService } from 'ngx-cookie-service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-task-users',
  templateUrl: './task-users.component.html',
  styleUrls: ['./task-users.component.scss'],
})
export class TaskUsersComponent {
  @Input() displayedTaskUserColumns: any;

  commonNotificationText = CommonNotificationText;

  @Input() taskId: Guid;

  @Input() showAssignUsers: boolean;

  @Select(TaskState.getTaskUsersDetails)
  taskUsersData$: Observable<Array<any>>;

  @Select(TaskState.gettaskUsersDataLength)
  taskUsersDataLength$: Observable<number>;

  isAssignedToAllTask = false;
  authorizedRole = AuthorizedRole;
  authorizedRoleName = AuthorizedRoleName;

  @ViewChild(MatSort) sort: MatSort;

  listParameters: MainListParameters = new MainListParameters();
  isAdministrativeFieldVisible =
    this.cookieService.get('isAdministrativeFieldVisible') === 'true';

  @Input() triggerDataFromHeader: Observable<any>;

  ids?: Array<Guid>;
  @Input() triggerReloadList: any;
  @Select(TaskState.totalRecordOfTaskUsers)
  totalRecordOfTaskUsers$: Observable<number>;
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
      this.taskId = data.universalId;
      this.showAssignUsers = data.showAssignUsers;
      this.getList();
    });

    this.triggerReloadList?.subscribe((data) => {
      this.taskId = data;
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
      taskId: this.taskId,
      isTaskUser: !this.showAssignUsers,
    };

    return queryParams;
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.taskId = this.store.selectSnapshot(TaskState.getTaskId)!;
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
  }

  getList(): void {
    this.store
      .dispatch(new GetTaskUsersDetails(this.getParamter()))
      .subscribe();
  }

  getSelectedIds(element?: any): void {
    this.ids = [];
    this.ids.push(element.universalId);
  }

  onAllDelete(): void {
    this.ids = [];

    this.taskUsersData$.subscribe((x) => {
      x.forEach((element) => {
        if (element.permissionId !== this.authorizedRole.Owner) {
          this.ids?.push(element.universalId);
        }
      });
    });
    if (this.ids.length) this.deleteDialog();
  }

  onDelete(element: any) {
    this.spinner.hide();
    this.getSelectedIds(element);
    this.deleteDialog();
  }

  deleteDialog(): void {
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          ids: this.ids,
          type: ConfirmationType.Delete,
          moduleId: Modules.TaskUsers,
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

  checkAssignedToAllTask() {
    this.taskUsersData$.subscribe((x) => {
      this.isAssignedToAllTask = x.every(
        (item: any) => item.isAssigned === true
      );
    });
  }

  assignToAllTask(event: any): void {
    this.taskUsersData$.subscribe((y) => {
      y.forEach((element) => {
        if (element.permissionId !== this.authorizedRole.Owner) {
          element.isAssigned = event.checked;
        }
      });
      this.checkAssignedToAllTask();
    });
  }

  pageChanged(pageIndex: number): void {
    this.taskId = this.store.selectSnapshot(TaskState.getTaskId)!;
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
      this.displayedTaskUserColumns = [
        'no',
        'fullName',
        'permissionId',
        'close',
      ];
    }
  }
}
