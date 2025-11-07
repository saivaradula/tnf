import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import { ActivatedRoute } from '@angular/router';
import {
  CommonNotificationText,
  FeeType,
  ModuleName,
  Modules,
  NotificationTextMessage,
  PermissionType,
  RoutingPath,
} from '@app/core/enums';
import { MainListParameters, TaskModel } from '@app/core/models';
import { CommonService } from '@app/core/services';
import { AddClosePopupComponent } from '@app/core/shared/components';
import {
  GetTaskClientsDetails,
  GetTaskDataByTaskId,
  GetTaskUsersDetails,
  SaveTask,
  SaveTaskClients,
  SetDefaultTaskId,
  SettingsState,
  TaskState,
} from '@app/core/store';
import { AddJobsComponent } from '@app/modules/home/jobs/add-jobs/add-jobs.component';
import { Select, Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';
import { TaskBasicInfoComponent } from './task-basic-info/task-basic-info.component';
import { TaskClientsComponent } from './task-clients/task-clients.component';
import { TaskSubtasksComponent } from './task-subtasks/task-subtasks.component';
import { TaskUsersComponent } from './task-users/task-users.component';
@Component({
  selector: 'app-add-task',
  templateUrl: './add-task.component.html',
  styleUrls: ['./add-task.component.scss'],
})
export class AddTaskComponent implements OnInit, OnDestroy {
  moduleName = ModuleName.Tasks;
  moduleId = Modules.Tasks;

  taskId = Guid.EMPTY as unknown as Guid;
  subscriptionRouting: Subscription;
  saveTaskSubscription: Subscription;
  cancelTaskSubscription: Subscription;

  taskData: TaskModel;

  triggerEditTaskBasicInfoData: Subject<any> = new Subject<any>();
  triggerEditSubTaskData: Subject<any> = new Subject<any>();
  triggerListUserData: Subject<any> = new Subject<any>();

  @Input()
  triggerCancelTask: Observable<any>;

  @Input()
  triggerSaveTask: Observable<any>;

  @ViewChild(TaskBasicInfoComponent, { static: false })
  basicInfoDetails;

  @ViewChild(TaskSubtasksComponent, { static: false })
  subTasksDetails;

  @ViewChild(TaskUsersComponent, { static: false })
  taskUsersDetails;

  @ViewChild(TaskClientsComponent, { static: false })
  taskClientsDetails;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  @Select(TaskState.taskData)
  getTaskData$: Observable<any>;

  @Select(TaskState.getTaskClientsDetails)
  taskClientsData$: Observable<Array<any>>;

  @Select(SettingsState.getSelectedMenuPermission)
  isViewPermission$: Observable<any>;

  listParameters: MainListParameters = new MainListParameters();

  showAssignUsers = false;
  showAssignClients = false;
  isExpandAll = false;
  istoggleSideList = true;
  isShowSideListAction = false;
  permissionType = PermissionType;

  headerText = '';

  displayedTaskClientColumns: string[] = [
    'no',
    'fullName',
    'timenfee',
    'fixedprice',
    'nonbillable',
    'close',
  ];

  displayedTaskUserColumns: string[] = [
    'no',
    'fullName',
    'permissionId',
    'billableRate',
    'costRate',
    'close',
  ];

  triggerTaskId: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  monthForm: FormGroup;
  monthList: string[] = [];
  monthOfYear = +new Date().getMonth() + 1;
  triggerMonthChange: BehaviorSubject<number> = new BehaviorSubject<number>(
    this.monthOfYear
  );
  reloadSideList: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  selectedIndex = 0;
  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  addTaskSubscription: Subscription;
  commonNotificationText = CommonNotificationText;

  @Input()
  triggerAddTask: Observable<any>;
  isHideSideList = false;

  @Input()
  isFromAssignTask = false;
  constructor(
    private store: Store,
    private _Activatedroute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    public commonService: CommonService,
    public dialog: MatDialog,
    public formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.monthForm = this.formBuilder.group({
      monthOfYear: new FormControl(this.monthOfYear),
    });
    this.bindMonthList();
    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        if (!this.isFromAssignTask) {
          if (params.keys.length > 0) {
            this.taskId = Buffer.from(
              params.get('id')!,
              'base64'
            ).toString() as unknown as Guid;
            this.selectedIndex = +params.get('tabId')!;
            this.triggerTaskId.next({
              taskId: this.taskId,
              moduleId: this.moduleId,
            });
            this.showAssignUsers = false;
            this.showAssignClients = false;
            this.editTask();
            this.monthChange();
          } else {
            this.taskId = Guid.EMPTY as unknown as Guid;
            this.headerText = 'Add New Task';
          }
        }
      }
    );

    this.addTaskSubscription = this.triggerAddTask?.subscribe((res) => {
      this.isHideSideList = res.isHideSideList;
      this.taskId = Guid.EMPTY as unknown as Guid;
      this.headerText = 'Add New Task';
    });

    this.saveTaskSubscription = this.triggerSaveTask?.subscribe((isExits) => {
      this.onSave(isExits);
    });

    this.cancelTaskSubscription = this.triggerCancelTask?.subscribe(() => {
      this.onCancel(true);
    });
  }

  tabClick(tab) {
    this.selectedIndex = tab.index;
    window.dispatchEvent(new Event('resize'));
  }

  bindMonthList(): void {
    this.monthList = Array.from({ length: 12 }, (e, i) => {
      return (
        new Date(0, i + 1, 0).toLocaleDateString('en', {
          month: 'long',
        }) +
        ' ' +
        new Date().getFullYear()
      );
    });
  }

  monthChange(): void {
    this.triggerMonthChange.next(this.monthForm.controls.monthOfYear.value);
  }

  getParamter(): any {
    const queryParams = {
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      showAssignUsers: !this.showAssignUsers,
      showAssignClients: !this.showAssignClients,
    };

    return queryParams;
  }

  getTaskUsersDetails(): void {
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
    this.store.dispatch(new GetTaskUsersDetails(queryParams)).subscribe();
  }

  getTaskClientsDetails(): void {
    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.listParameters.filter,
      taskId: this.taskId,
      isTaskClient: !this.showAssignClients,
    };
    this.store
      .dispatch(new GetTaskClientsDetails(queryParams))
      .subscribe(() => {
        this.taskClientsDetails.checkAssignedAllFee();
      });
  }

  editTask(): void {
    setTimeout(() => {
      this.spinner.show();
      this.getTaskUsersDetails();
      this.getTaskClientsDetails();

      this.store
        .dispatch(new GetTaskDataByTaskId(this.taskId))
        .subscribe((res) => {
          this.headerText = `${res.task.taskData.name} (${res.task.taskData.taskCode})`;
          this.triggerEditTaskBasicInfoData.next(res.task.taskData);
          this.triggerEditSubTaskData.next(res.task.taskData.subTasks);
        });
    }, 1000);
  }

  showSideListAction(val: any): void {
    this.isShowSideListAction = val;
    if (!val) this.triggerData();
  }

  toggleSideList(): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }

  setHighlightData(isExit: boolean): void {
    this.commonService.setHighlightData(
      this.taskId,
      isExit,
      Modules.Tasks,
      RoutingPath.addTask
    );
  }

  onSave(isExit: boolean): void {
    if (this.basicInfoDetails.taskForm.invalid) {
      this.commonService.addValidation(this.basicInfoDetails.taskForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (
        this.dataSubmit() &&
        (this.basicInfoDetails?.taskForm.dirty ||
          this.subTasksDetails?.detailArray.dirty)
      ) {
        this.onSaveTask(isExit);
      } else if (this.taskClientsDetails.isTaskClientUpdated) {
        this.onSaveTaskClient(isExit);
      }
    }
  }

  onSaveTaskClient(isExit): void {
    this.spinner.show();

    let taskClientsDataList;

    this.taskClientsData$.subscribe((x) => {
      taskClientsDataList = x;
    });

    this.store
      .dispatch(new SaveTaskClients(this.taskId, taskClientsDataList))
      .pipe()
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.onSuccesResponse(isExit);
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

  onSaveTask(isExit): void {
    this.store
      .dispatch(new SaveTask(this.taskData))
      .pipe()
      .subscribe(
        (res) => {
          if (res?.task.isSuccess) {
            this.onSuccesResponse(isExit);
          } else {
            this.commonService.onFailure(res.task.statusMessage);
          }
        },
        (err) => {
          this.commonService.onFailure(err.message);
        }
      );
  }

  onSuccesResponse(isExit): void {
    if (!isExit) {
      this.setHighlightData(isExit);
      this.onCancel(true);
      if (!this.isFromAssignTask) {
        this.commonService.onEditRouting(this.moduleId, this.taskId, 1);
      }
      this.selectedIndex = 1;
      this.reloadSideList.next(null);
    } else {
      this.setHighlightData(isExit);

      this.onCancel(false);
      this.commonService.onListRouting(this.moduleId);
    }
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
  }

  dataSubmitFortaskFees(): any {
    const taskFeesData = new Array<any>();
    taskFeesData.push({
      universalId: this.basicInfoDetails.timeAndFeeId,
      feeTypeId: FeeType.TimeAndFee,
      feeAmount:
        +this.basicInfoDetails.taskForm.controls.timeAndFeesPrice.value,
      isDefault:
        this.basicInfoDetails.taskForm.controls.feesType.value ===
        FeeType.TimeAndFee,
    });

    taskFeesData.push({
      universalId: this.basicInfoDetails.fixedFeeId,
      feeTypeId: FeeType.FixedPrice,
      feeAmount: +this.basicInfoDetails.taskForm.controls.fixedPrice.value,
      isDefault:
        this.basicInfoDetails.taskForm.controls.feesType.value ===
        FeeType.FixedPrice,
    });

    taskFeesData.push({
      universalId: this.basicInfoDetails.nonBillableId,
      feeTypeId: FeeType.NonBillable,
      feeAmount:
        +this.basicInfoDetails.taskForm.controls.nonBillablePrice.value,
      isDefault:
        this.basicInfoDetails.taskForm.controls.feesType.value ===
        FeeType.NonBillable,
    });
    return taskFeesData;
  }

  dataSubmit(): boolean {
    this.spinner.show();

    try {
      const subTaskData = new Array<any>();
      this.subTasksDetails.detailArray?.getRawValue().forEach((x) => {
        if (x.name !== '') {
          subTaskData.push({
            universalId: x.id,
            name: x.name,
            isBillable: x.isBillable,
          });
        }
      });

      this.taskData = {
        universalId: this.taskId,
        name: this.basicInfoDetails.taskForm.controls.name.value,
        estimatedTime:
          this.basicInfoDetails.taskForm.controls.estimatedTime.value,
        isDemoData: false,
        subTasks: subTaskData,
        taskFees: this.dataSubmitFortaskFees(),
        addToAllFutureClients:
          this.basicInfoDetails.taskForm.controls.addToAllFutureClients.value,
        addToAllExistingClients:
          this.basicInfoDetails.taskForm.controls.addToAllExistingClients.value,
        addToAllFutureUsers:
          this.basicInfoDetails.taskForm.controls.addToAllFutureUsers.value,
        addToAllExistingUsers:
          this.basicInfoDetails.taskForm.controls.addToAllExistingUsers.value,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  ngOnDestroy(): void {
    this.subscriptionRouting.unsubscribe();
    this.addTaskSubscription?.unsubscribe();
    this.saveTaskSubscription?.unsubscribe();
    this.cancelTaskSubscription?.unsubscribe();
  }

  onCancel(isCancelClick: boolean): void {
    this.taskId =
      this.store.selectSnapshot(TaskState.getTaskId) ?? this.defaultUniversalId;
    if (isCancelClick && this.taskId !== (Guid.EMPTY as unknown as Guid)) {
      this.editTask();
    } else {
      this.taskId = Guid.EMPTY as unknown as Guid;
      this.store.dispatch(SetDefaultTaskId);
      this.ngOnInit();
      this.basicInfoDetails.ngOnInit();
    }
  }

  triggerData(): void {
    setTimeout(() => {
      if (this.taskId !== (Guid.EMPTY as unknown as Guid)) {
        this.getTaskData$.subscribe((x) => {
          this.triggerEditTaskBasicInfoData.next(x);
          this.triggerEditSubTaskData.next(x.subTasks);
        });
      }
    }, 500);
  }

  toggleAssignUser(): void {
    this.showAssignUsers = !this.showAssignUsers;
    this.spinner.show();
    this.getTaskUsersDetails();
    this.triggerData();
  }

  toggleAssignClient(): void {
    this.showAssignClients = !this.showAssignClients;
    this.spinner.show();
    this.getTaskClientsDetails();
    this.triggerData();
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }

  addJobClick() {
    const dialogRef = this.dialog.open(AddJobsComponent, {
      data: {
        moduleId: this.moduleId,
        taskId: this.taskId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      this.triggerTaskId.next({
        taskId: this.taskId,
        moduleId: this.moduleId,
      });
    });
  }
}
