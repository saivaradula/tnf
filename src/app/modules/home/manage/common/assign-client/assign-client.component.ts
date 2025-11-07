import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { Modules, NotificationTextMessage } from '@app/core/enums';
import { CommonService } from '@app/core/services';
import {
  SaveTaskClients,
  SaveUserClients,
  TaskState,
  UserState,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { UserClientsComponent } from '../../users/add-user/user-clients/user-clients.component';

@Component({
  selector: 'app-assign-client',
  templateUrl: './assign-client.component.html',
  styleUrls: ['./assign-client.component.scss'],
})
export class AssignClientComponent {
  displayedTaskClientColumns: string[] = [
    'no',
    'fullName',
    'timenfee',
    'fixedprice',
    'nonbillable',
    //'assignToAllClient',
  ];

  displayedUserClientColumns: string[] = [
    'no',
    'fullName',
    'isManager',
    'isRegularUser',
    //'assignToAllClient',
  ];

  isManager: boolean = false;
  assignedType: number = 0;

  @ViewChild(UserClientsComponent, { static: false })
    userAssignedClientsData;

  triggerAddClient: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerDataFromHeader: Subject<any> = new Subject<any>();
  showAddClient = false;
  triggerSaveClient: Subject<any> = new Subject<any>();
  triggerCancelClient: Subject<any> = new Subject<any>();
  moduleIdEnum = Modules;

  @Output()
  readonly triggerReloadList = new EventEmitter<any>();

  @Select(TaskState.getTaskClientsDetails)
  taskClientsData$: Observable<Array<any>>;

  @Select(UserState.getUserClientsDetails)
  userClientsData$: Observable<Array<any>>;

  isAssignedToAllClient = false;

  @Input() taskId: Guid;
  @Input() userId: Guid;
  @Input() getModuleId: number;

  @Output()
  readonly toggleAssignClient = new EventEmitter<any>();
  universalId = Guid.EMPTY as unknown as Guid;
  constructor(
    private store: Store,
    public commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.checkAssignedToAllTask();
    if (this.getModuleId === Modules.Tasks) {
      this.universalId = this.taskId;
    } else {
      this.universalId = this.userId;
    }
  }

  onSaveClick() {
    this.spinner.show();
    let clientsDataList;
    let actionName;

    if (this.getModuleId === Modules.Tasks) {
      actionName = SaveTaskClients;
      this.taskClientsData$.subscribe((x) => {
        clientsDataList = x;
      });

     
      this.store
      .dispatch(new actionName(this.universalId, clientsDataList))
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
    } else {
      actionName = SaveUserClients;
      this.userClientsData$.subscribe((x) => {
        clientsDataList = x;
      });

      
      let selectedClients = clientsDataList.filter(x=>x.isAssigned).length;

      if(this.userAssignedClientsData.isAllManagers )
        {
        this.isManager = true;
        this.assignedType = 1;
      } 
      else if(this.userAssignedClientsData.isAllRegularUsers)
      {
         this.isManager = false;
         this.assignedType = 1;
      }
      else if((!this.userAssignedClientsData.isAllManagers || !this.userAssignedClientsData.isAllRegularUsers)  && selectedClients == 0 )
      {
        this.isManager = false;
        this.assignedType = 2;
      }
      else
      {
       this.isManager = false;
       this.assignedType = 0;
      }

      this.store
      .dispatch(new actionName(this.universalId, clientsDataList, this.isManager, this.assignedType))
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

    
  }

  addClient() {
    const data = {
      isHideSideList: true,
    };
    this.triggerAddClient.next(data);
    this.showAddClient = true;
  }

  onBackLinkClick(): void {
    this.showAddClient = false;
    if (this.getModuleId === Modules.Tasks) {
      this.triggerReloadList.emit(this.taskId);
    }
    if (this.getModuleId === Modules.Users) {
      this.triggerReloadList.emit(this.userId);
    }
  }

  onSaveClient(): void {
    this.triggerSaveClient.next(false);
  }

  onCancelClient() {
    this.triggerCancelClient.next();
  }

  checkAssignedToAllTask() {
    this.taskClientsData$.subscribe((x) => {
      this.isAssignedToAllClient = x.every(
        (item: any) => item.isAssigned === true
      );
    });
  }

  assignToAllClient(event: any): void {
    this.taskClientsData$.subscribe((x) => {
      x.forEach((x) => (x.isAssigned = event.checked));
    });
    this.checkAssignedToAllTask();
  }

  onCloseClick() {
    this.toggleAssignClient.emit();
  }

  onSearch(event: any): void {
    const data = {
      search: event.target.value,
      universalId: this.universalId,
      showAssignClients: true, //ViceVersa
    };

    this.triggerDataFromHeader.next(data);
  }
}
