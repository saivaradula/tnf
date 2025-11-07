import { FlatTreeControl } from '@angular/cdk/tree';
import { Component, Input, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import {
  MatTreeFlatDataSource,
  MatTreeFlattener,
} from '@angular/material/tree';
import {
  CommonNotificationText,
  ConfirmationType,
  FeeType,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import { ListModel, MainListParameters } from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  ClientState,
  GetClientTasksDetails,
  GetResetData,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';

//Extends Child model and have all the properties of Parent model
export class ListModelNode extends ListModel {
  userId: Guid;
  isAssigned: boolean;
  isDisbaled: boolean;
  fullName: string;
  taskName: string;
  taskId: Guid;
  costRate: number;
  billable: number;
  isAdminOrOwner: boolean;
  feeTypeId: number;
  feeAmount: number;
  timeAndFeesPrice: number;
  fixedPrice: number;
  subTasks: Array<ListModelNode>;
}

export class ListModelFlatNode extends ListModelNode {
  expandable: boolean;
  level: number;
}

@Component({
  selector: 'app-client-tasks',
  templateUrl: './client-tasks.component.html',
  styleUrls: ['./client-tasks.component.scss'],
})
export class ClientTasksComponent {
  @Input() displayClientTaskColumns: any;
  commonNotificationText = CommonNotificationText;

  @Select(ClientState.getClientTasksDetails)
  clientTasksData$: Observable<Array<any>>;

  @Select(ClientState.getClientsTaskDataLength)
  clientTasksDetailsLength$: Observable<number>;

  @Input() clientId: Guid;

  @Input() showAssignTasks: boolean;

  listParameters: MainListParameters = new MainListParameters();

  @ViewChild(MatSort) sort: MatSort;

  @Input() triggerDataFromHeader: Observable<any>;

  isTimeAndFee = false;
  isFixedPrice = false;
  isNonBillable = false;
  isAssignedToAllTask = false;
  disableAllAssignCheckbox = true;
  isTaskUpdate = false;

  feeType = FeeType;
  resetParams: any[] = [];
  @Select(ClientState.totalRecordOfClientTask)
  totalRecordOfClientTask$: Observable<number>;

  //All the properties of Parent & Child model  with additional expandable,level property
  private transformer = (node: ListModelNode, level: number) => {
    return {
      expandable: !!node.subTasks && node.subTasks.length > 0,
      userId: node.userId,
      isAssigned: node.isAssigned,
      fullName: node.fullName,
      taskName: node.taskName,
      taskId: node.taskId,
      costRate: node.costRate,
      billable: node.billable,
      isAdminOrOwner: node.isAdminOrOwner,
      feeTypeId: node.feeTypeId,
      feeAmount: node.feeAmount,
      name: node.name,
      universalId: node.universalId,
      subTasks: node.subTasks,
      isDisbaled: node.isDisbaled,
      timeAndFeesPrice: node.timeAndFeesPrice,
      fixedPrice: node.fixedPrice,
      level: level,
    };
  };

  treeControl = new FlatTreeControl<ListModelFlatNode>(
    (node) => node.level,
    (node) => node.expandable
  );

  treeFlattener = new MatTreeFlattener(
    this.transformer,
    (node) => node.level,
    (node) => node.expandable,
    (node) => node.subTasks
  );

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);
  isCollapse = true;

  ids?: Array<Guid>;
  @Input() triggerReloadList: any;

  constructor(
    private store: Store,
    private notifier: NotificationService,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog,
    public commonService: CommonService
  ) {}

  hasChild = (_: number, node: ListModelFlatNode) => node.expandable;

  ngOnInit(): void {
    setTimeout(() => {
      this.clientTasksData$.subscribe((x) => {
        this.dataSource.data = x;
      });
    }, 1500);

    this.triggerDataFromHeader?.subscribe((data) => {
      this.listParameters.search = data.search;
      this.clientId = data.universalId;
      this.getList();
    });
    this.checkAssignedAllFee();
    this.triggerReloadList?.subscribe((data) => {
      this.clientId = data;
      this.getList();
    });
  }

  collapseAll(isCollapse: boolean): void {
    if (isCollapse) {
      this.isCollapse = isCollapse;
      this.treeControl.collapseAll();
    } else {
      this.isCollapse = isCollapse;
      this.treeControl.expandAll();
    }
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.clientId = this.store.selectSnapshot(ClientState.getClientId)!;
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
      clientId: this.clientId,
      isClientTask: !this.showAssignTasks,
    };
    return queryParams;
  }

  getList(): void {
    this.store
      .dispatch(new GetClientTasksDetails(this.getParamter()))
      .subscribe();
  }

  isAssignChange(element, event): void {
    this.clientTasksData$.subscribe((data) => {
      data.forEach((x) => {
        if (x.taskId === element.taskId) {
          x.isAssigned = event.checked;
        }
      });
    });
  }

  checkAssignedToAllTask() {
    this.clientTasksData$.subscribe((x) => {
      this.isAssignedToAllTask = x.every(
        (item: any) => item.isAssigned === true
      );
    });
  }

  assignToAllTask(event: any): void {
    this.clientTasksData$.subscribe((x) => {
      x.forEach((x) => (x.isAssigned = event.checked));
      this.dataSource.data = x;
      this.checkAssignedToAllTask();
    });
  }

  onAllFeeChecked(event: any, feeType: FeeType): void {
    this.clientTasksData$.subscribe((x) => {
      if (event !== null) {
        x.forEach((x) => (x.feeTypeId = event.checked ? feeType : null));
        this.dataSource.data = x;

        this.checkAssignedAllFee();
      }
    });
    event = null;
  }

  onFeeChange(event: any, element: any, feeType: FeeType): void {
    event.preventDefault();

    element.isDisbaled = false;

    this.clientTasksData$.subscribe((data) => {
      data.forEach((x) => {
        if (x.taskId === element.taskId) {
          if (element.feeTypeId !== feeType) {
            x.feeTypeId = feeType;
          } else {
            x.feeTypeId = null;
          }
        }
      });
      this.dataSource.data = data;
      this.checkAssignedAllFee();
      element = null;
    });
  }

  getResetParams(element?: any) {
    this.resetParams = [];
    if (element === undefined) {
      this.dataSource.data.forEach((element) => {
        const obj = {
          taskId: element.taskId,
          feeTypeId: element.feeTypeId ? element.feeTypeId : null,
        };
        this.resetParams?.push(obj);
      });
    } else {
      const obj = {
        taskId: element.taskId,
        feeTypeId: element.feeTypeId,
      };
      this.resetParams?.push(obj);
    }
  }

  onReset(element?: any) {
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
      this.clientTasksData$.subscribe((data) => {
        data.forEach((ele) => {
          if (ele.taskId === value.taskId) {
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

  onAmountChange(element: any): void {
    this.clientTasksData$.subscribe((data) => {
      data.forEach((x) => {
        if (x.taskId === element.taskId) {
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
      element = null;
    });
  }

  getSelectedIds(element?: any): void {
    this.ids = [];
    this.ids.push(element.universalId);
  }

  onAllDelete(): void {
    this.ids = [];
    this.dataSource.data.forEach((element) => {
      this.ids?.push(element.universalId);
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
          moduleId: Modules.ClientTasks,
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
    this.clientTasksData$.subscribe((x) => {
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
}
