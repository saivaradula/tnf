import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Modules, NotificationTextMessage } from '@app/core/enums';
import { CommonService } from '@app/core/services';
import {
  ClientState,
  SaveClientUsers,
  SaveTaskUsers,
  TaskState,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Component({
  selector: 'app-assign-user',
  templateUrl: './assign-user.component.html',
  styleUrls: ['./assign-user.component.scss'],
})
export class AssignUserComponent implements OnInit {
  @Select(TaskState.getTaskUsersDetails)
  taskUsersData$: Observable<Array<any>>;

  @Select(ClientState.getClientUsersDetails)
  taskClientsData$: Observable<Array<any>>;

  isAssignedToAllTask = false;
  showAddUser = false;
  isExit = false;

  @Input() taskId: Guid;
  @Input() clientId: Guid;
  @Input() getModuleId: number;

  @Output()
  readonly toggleAssignUser = new EventEmitter<any>();

  triggerDataFromHeader: Subject<any> = new Subject<any>();
  triggerAddUser: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerSaveUser: Subject<any> = new Subject<any>();
  triggerCancelUser: Subject<any> = new Subject<any>();
  @Output()
  readonly triggerReloadList = new EventEmitter<any>();
  moduleIdEnum = Modules;
  displayedTaskUserColumns: string[] = [
    'no',
    'fullName',
    'permissionId',
    'billableRate',
    'costRate',
    'assignToThisTask',
  ];

  displayedClientUserColumns: string[] = [
    'no',
    'fullName',
    'permissionId',
    'billableRate',
    'costRate',
    'isManager',
    'isRegularUser',
    // 'assignToAllUsers',
  ];
  modules = Modules;
  isAssignedToAllUsers = false;
  universalId = Guid.EMPTY as unknown as Guid;
  constructor(
    private store: Store,
    public commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    if (this.getModuleId === Modules.Tasks) {
      this.universalId = this.taskId;
    } else {
      this.universalId = this.clientId;
    }
  }

  onSaveClick() {
    this.spinner.show();
    let taskUsersDataList;
    let actionName;
    let id;

    if (this.getModuleId === Modules.Tasks) {
      actionName = SaveTaskUsers;
      id = this.taskId;
      this.taskUsersData$.subscribe((x) => {
        taskUsersDataList = x;
      });
    } else {
      actionName = SaveClientUsers;
      id = this.clientId;
      this.taskClientsData$.subscribe((x) => {
        taskUsersDataList = x;
      });
    }

    this.store
      .dispatch(new actionName(id, taskUsersDataList))
      .pipe()
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.commonService.onSuccess(
              NotificationTextMessage.successMessage
            );
            this.onCloseClick();
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.spinner.hide();
          this.commonService.onFailure(err.message);
        }
      );
  }

  onSearch(event: any): void {
    const data = {
      search: event.target.value,
      universalId: this.universalId,
      showAssignUsers: true, //ViceVersa
    };

    this.triggerDataFromHeader.next(data);
  }

  onCloseClick() {
    this.toggleAssignUser.emit();
  }

  addUser() {
    const data = {
      isHideSideList: true,
    };
    this.triggerAddUser.next(data);
    this.showAddUser = true;
  }

  onBackLinkClick(): void {
    this.showAddUser = false;
    if (this.getModuleId === Modules.Clients) {
      this.triggerReloadList.emit(this.clientId);
    }
    if (this.getModuleId === Modules.Tasks) {
      this.triggerReloadList.emit(this.taskId);
    }
  }

  onSaveUser(): void {
    this.triggerSaveUser.next(this.isExit);
  }

  onCancelUser() {
    this.triggerCancelUser.next();
  }
}
