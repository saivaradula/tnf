import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Modules, NotificationTextMessage } from '@app/core/enums';
import { CommonService } from '@app/core/services';
import {
  ClientState,
  SaveClientTask,
  SaveUserTask,
  UserState,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable, Subject } from 'rxjs';

@Component({
  selector: 'app-assign-tasks',
  templateUrl: './assign-tasks.component.html',
  styleUrls: ['./assign-tasks.component.scss'],
})
export class AssignTasksComponent implements OnInit {
  constructor(
    private store: Store,
    public commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {}

  @Select(ClientState.getClientTasksDetails)
  clientsTaskData$: Observable<Array<any>>;

  @Select(UserState.getUserTasksDetails)
  usersTaskData$: Observable<Array<any>>;

  isAssignedToAllTask = false;
  showAssignTasks = true;
  @Input() clientId: Guid;
  @Input() userId: Guid;

  @Input() getModuleId: number;

  @Output()
  readonly toggleAssignTask = new EventEmitter<any>();
  triggerAddTask: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerDataFromHeader: Subject<any> = new Subject<any>();
  showAddTask = false;
  triggerSaveTask: Subject<any> = new Subject<any>();
  triggerCancelTask: Subject<any> = new Subject<any>();
  moduleIdEnum = Modules;

  displayClientTaskColumns: string[] = [
    'taskName',
    'timenfee',
    'fixedprice',
    'nonbillable',
    //'assignToThisClient',
  ];

  displayedUserTaskColumns: string[] = ['no', 'taskName', 'isAssigned'];
  universalId = Guid.EMPTY as unknown as Guid;
  @Output()
  readonly triggerReloadList = new EventEmitter<any>();

  ngOnInit(): void {
    if (this.getModuleId === Modules.Clients) {
      this.universalId = this.clientId;
    } else {
      this.universalId = this.userId;
    }
  }

  onSaveClick() {
    this.spinner.show();
    let tasksDataList;
    let actionName;
    let id;
    let clientTasksDataList: any[] = [];

    if (this.getModuleId === Modules.Clients) {
      actionName = SaveClientTask;
      id = this.clientId;
      this.clientsTaskData$.subscribe((x) => {
        x.forEach((element) => {
          const data = {
            taskId: element.taskId,
            name: element.taskName,
            feeTypeId: element.feeTypeId,
            // isAssigned: element.isAssigned,
            timeAndFeesPrice: element.timeAndFeesPrice ?? 0,
            fixedPrice: element.fixedPrice ?? 0,
            isAssigned: element.feeTypeId !== null ? true : false,
          };
          clientTasksDataList.push(data);
        });
      });
    } else {
      actionName = SaveUserTask;
      id = this.userId;
      this.usersTaskData$.subscribe((x) => {
        tasksDataList = x;
      });
    }

    this.store
      .dispatch(
        new actionName(
          id,
          this.getModuleId === Modules.Users
            ? tasksDataList
            : clientTasksDataList
        )
      )
      .pipe()
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.commonService.onSucess();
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
      showAssignTasks: true,
    };
    this.triggerDataFromHeader.next(data);
  }

  onCloseClick() {
    this.toggleAssignTask.emit();
  }

  onBackLinkClick(): void {
    this.showAddTask = false;
    if (this.getModuleId === Modules.Clients) {
      this.triggerReloadList.emit(this.clientId);
    }
    if (this.getModuleId === Modules.Users) {
      this.triggerReloadList.emit(this.userId);
    }
  }

  addTask() {
    const data = {
      isHideSideList: true,
    };
    this.triggerAddTask.next(data);
    this.showAddTask = true;
  }

  onSaveTask(): void {
    this.triggerSaveTask.next(false);
  }

  onCancelTask() {
    this.triggerCancelTask.next();
  }
}
