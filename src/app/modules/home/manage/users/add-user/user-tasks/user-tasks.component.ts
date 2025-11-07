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
import { GetUserTasksDetails, UserState } from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-user-tasks',
  templateUrl: './user-tasks.component.html',
  styleUrls: ['./user-tasks.component.scss'],
})
export class UserTasksComponent implements OnInit {
  @Input() displayedUserTaskColumns: any;

  commonNotificationText = CommonNotificationText;

  @Input() userId: Guid;

  @Input() showAssignTasks: boolean;

  @Select(UserState.getUserTasksDetails)
  userTasksData$: Observable<Array<any>>;

  @Select(UserState.getUserTasksDataLength)
  userTasksDataLength$: Observable<number>;

  @Select(UserState.totalRecordOfUserTask)
  totalRecordOfUserTask$: Observable<number>;

  isAssignedToAllTask = false;
  isTaskUpdate = false;

  @ViewChild(MatSort) sort: MatSort;

  listParameters: MainListParameters = new MainListParameters();

  @Input() triggerDataFromHeader: Observable<any>;

  ids?: Array<Guid>;
  @Input() triggerReloadList: any;
  authorizedRole = AuthorizedRole;
  constructor(
    private store: Store,
    private notifier: NotificationService,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.triggerDataFromHeader?.subscribe((data) => {
      this.listParameters.search = data.search;
      this.userId = data.universalId;
      this.showAssignTasks = data.showAssignTasks;
      this.getList();
    });
    this.checkAssignedToAllTask();
    this.triggerReloadList?.subscribe((data) => {
      this.userId = data;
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
      userId: this.userId,
      isUserTask: !this.showAssignTasks,
    };

    return queryParams;
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.userId = this.store.selectSnapshot(UserState.getUserId)!;
    if (sortOrder) {
      this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
      this.listParameters.sortBy = sortBy;
    } else {
      this.listParameters.sortOrder = true;
      this.listParameters.sortBy = '';
    }
    this.getList();
  }

  getList(): void {
    this.store
      .dispatch(new GetUserTasksDetails(this.getParamter()))
      .subscribe();
  }

  getSelectedIds(element?: any): void {
    this.ids = [];
    this.ids.push(element.universalId);
  }

  onAllDelete(): void {
    this.ids = [];

    this.userTasksData$.subscribe((x) => {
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
          moduleId: Modules.UserTasks,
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
    this.userTasksData$.subscribe((x) => {
      this.isAssignedToAllTask = x.every(
        (item: any) => item.isAssigned === true
      );
    });
  }

  assignToAllTask(event: any): void {
    this.userTasksData$.subscribe((y) => {
      y.forEach((element) => {
        if (element.permissionId !== this.authorizedRole.Owner) {
          element.isAssigned = event.checked;
        }
      });
      this.checkAssignedToAllTask();
    });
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
