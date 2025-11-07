import { Component, Input, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import {
  CommonNotificationText,
  ConfirmationType,
  FeeType,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import { MainListParameters } from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  GetResetData,
  GetTaskClientsDetails,
  TaskState,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-task-clients',
  templateUrl: './task-clients.component.html',
  styleUrls: ['./task-clients.component.scss'],
})
export class TaskClientsComponent {
  @Input() displayedTaskClientColumns: any;

  commonNotificationText = CommonNotificationText;

  isAssignedToAllClient = false;
  isTimeAndFee = false;
  isFixedPrice = false;
  isNonBillable = false;
  isTaskClientUpdated = false;
  feeType = FeeType;

  @Select(TaskState.getTaskClientsDetails)
  taskClientsData$: Observable<Array<any>>;

  @Select(TaskState.gettaskClientsDataLength)
  taskClientsDataLength$: Observable<number>;

  @Select(TaskState.totalRecordOfTaskClient)
  totalRecordOfTaskClient$: Observable<number>;

  @Input() taskId: Guid;

  @Input() showAssignClients: boolean;

  ids?: Array<Guid>;

  listParameters: MainListParameters = new MainListParameters();

  @ViewChild(MatSort) sort: MatSort;

  @Input() triggerDataFromHeader: Observable<any>;
  @Input() triggerReloadList: any;
  dataSource = new MatTableDataSource();
  resetParams: any[] = [];
  constructor(
    private store: Store,
    private notifier: NotificationService,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog,
    public commonService: CommonService
  ) {}

  ngOnInit(): void {
    setTimeout(() => {
      this.taskClientsData$.subscribe((x) => {
        this.dataSource.data = x;
      });
    }, 1500);

    this.triggerDataFromHeader?.subscribe((data) => {
      this.listParameters.search = data.search;
      this.taskId = data.universalId;
      this.showAssignClients = data.showAssignClients;
      this.getList();
    });

    this.checkAssignedAllFee();

    this.triggerReloadList?.subscribe((data) => {
      this.taskId = data;
      this.getList();
    });
  }

  getResetParams(element?: any) {
    this.resetParams = [];
    if (element === undefined) {
      this.dataSource.data.forEach((element: any) => {
        const obj = {
          taskId: this.taskId,
          feeTypeId: element.feeTypeId ? element.feeTypeId : null,
        };
        this.resetParams?.push(obj);
      });
    } else {
      const obj = {
        taskId: this.taskId,
        feeTypeId: element.feeTypeId,
      };
      this.resetParams?.push(obj);
    }
  }

  onReset(element?: any): void {
    this.getResetParams(element);
    if (this.resetParams.length > 0) {
      this.store.dispatch(new GetResetData(this.resetParams)).subscribe((x) => {
        if (element == undefined) {
          this.resetData(x);
        } else {
          if (element.feeTypeId === this.feeType.TimeAndFee) {
            element.timeAndFeesPrice = x.client.resetData[0]?.feeAmount;
          } else if (element.feeTypeId === this.feeType.FixedPrice) {
            element.fixedPrice = x.client.resetData[0]?.feeAmount;
          }
          this.onAmountChange(element);
        }
      });
    } else {
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
    }
  }

  resetData(x): void {
    let tempData: any = [];
    x.client.resetData.forEach((value) => {
      tempData = [];
      this.taskClientsData$.subscribe((data) => {
        data.forEach((ele) => {
          if (ele.clientId === value.taskId) {
            if (ele.feeTypeId === this.feeType.TimeAndFee) {
              ele.timeAndFeesPrice = value.feeAmount;
            } else if (value.feeTypeId === this.feeType.FixedPrice) {
              ele.fixedPrice = value.feeAmount;
            }
          }
        });
        tempData = data;
      });
    });
    this.dataSource.data = tempData;
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.taskId = this.store.selectSnapshot(TaskState.getTaskId)!;
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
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
      isTaskClient: !this.showAssignClients,
    };

    return queryParams;
  }

  getList(): void {
    this.store
      .dispatch(new GetTaskClientsDetails(this.getParamter()))
      .subscribe();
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
      this.checkAssignedToAllTask();
    });
  }

  onAllFeeChecked(event: any, feeType: FeeType): void {
    this.taskClientsData$.subscribe((x) => {
      if (event !== null) {
        x.forEach((ele) => {
          ele.feeTypeId = event.checked ? feeType : 0;
          this.isAssigned(ele);
        });

        this.checkAssignedAllFee();
      }
    });
    event = null;
  }

  onFeeChange(event: any, element: any, feeType: FeeType): void {
    event.preventDefault();

    element.isDisabled = false;

    this.taskClientsData$.subscribe((x) => {
      x.forEach((x) => {
        if (x.clientId === element.clientId) {
          if (element.feeTypeId !== feeType) {
            x.feeTypeId = feeType;
          } else {
            x.feeTypeId = -1;
          }
        }
      });
      this.dataSource.data = x;
      this.checkAssignedAllFee();
    });

    this.isAssigned(element);
    element = null;
  }

  isAssigned(element) {
    element.isAssigned = element.feeTypeId !== -1;
  }

  getSelectedIds(element?: any): void {
    this.ids = [];
    this.ids.push(element.universalId);
  }

  onAllDelete(): void {
    this.ids = [];

    this.taskClientsData$.subscribe((x) => {
      x.forEach((element) => {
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
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          ids: this.ids,
          type: ConfirmationType.Delete,
          moduleId: Modules.TaskClients,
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

  checkAssignedAllFee() {
    this.taskClientsData$.subscribe((x) => {
      if (x.length > 0) {
        this.isTimeAndFee = x.every(
          (item: any) => item.feeTypeId === FeeType.TimeAndFee
        );

        this.isFixedPrice = x.every(
          (item: any) => item.feeTypeId === FeeType.FixedPrice
        );

        this.isNonBillable = x.every(
          (item: any) => item.feeTypeId === FeeType.NonBillable
        );
      }
    });
  }

  isAssignChange(element, event): void {
    this.taskClientsData$.subscribe((data) => {
      data.forEach((x) => {
        if (x.clientId === element.clientId) {
          x.isAssigned = event.checked;
        }
      });
    });
  }

  onAmountChange(element: any): void {
    this.taskClientsData$.subscribe((data) => {
      data.forEach((x) => {
        if (x.clientId === element.clientId) {
          if (x.feeTypeId === this.feeType.TimeAndFee) {
            x.timeAndFeesPrice = element.timeAndFeesPrice;
          } else if (element.feeTypeId === this.feeType.FixedPrice) {
            x.fixedPrice = element.fixedPrice;
          } else if (element.feeTypeId === this.feeType.NonBillable) {
            x.timeAndFeesPrice = element.timeAndFeesPrice;
            x.fixedPrice = element.fixedPrice;
          }
        }
      });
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
}
