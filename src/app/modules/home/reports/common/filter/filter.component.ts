import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import {
  ExpenseType,
  ListModel,
  SideListModel,
  UserModel,
} from '@app/core/models';
import {
  GetAllClientList,
  GetAllExpenseType,
  GetAllTasks,
  GetAllUsers,
  GetBusinessInvoice,
  SettingsState,
} from '@app/core/store';
import { GetAllJobs } from '@app/core/store/job';
import { Store } from '@ngxs/store';
import { tap } from 'rxjs/operators';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { InvoiceFilteredStatus, Modules } from '@app/core/enums';
import { UseEnumValuePipe } from '@app/core/pipes';

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent implements OnInit {
  statusFilter: any = [];
  filterForm: FormGroup;
  clientList: SideListModel[];
  taskList: SideListModel[];
  userList: UserModel[];
  jobList: ListModel[];
  expenseTypeList: ExpenseType[];
  selectedClientItems: any = [];
  selectedTaskItems: any = [];
  selectedUserItems: any = [];
  selectedJobItems: any = [];
  selectedExpenseTypeItems: any = [];
  selectedStatusItems: any = [];
  dropdownSettings: IDropdownSettings = {};
  selectedAppliedFilter = {
    selectedClientItems: [],
    selectedTaskItems: [],
    selectedUserItems: [],
    selectedJobItems: [],
    selectedExpenseTypeItems: [],
    selectedStatusItems: [],
    isDetailShow: false,
    billingStatus : -1,
  };
  invoiceRateSource:any;
  selectedBillingStatus : number = -1;
  @Input() triggerClearAllFilter: any;

  @Output()
  readonly triggerCloseFilter = new EventEmitter<any>();

  @Output()
  readonly appliedFilter = new EventEmitter<any>(false);
  module = Modules;
  @Input() moduleId: number;

  constructor(private store: Store, private fb: FormBuilder) {
    this.dropdownSettings = {
      singleSelection: false,
      idField: 'universalId',
      textField: 'name',
      selectAllText: 'Select All',
      unSelectAllText: 'Unselect All',
      itemsShowLimit: 2,
      allowSearchFilter: true,
    };
  }

  ngOnInit(): void {
    this.getBusinessInvoice();
    this.triggerClearAllFilter.subscribe(() => {
      this.selectedClientItems = [];
      this.selectedTaskItems = [];
      this.selectedJobItems = [];
      this.selectedUserItems = [];
      this.selectedStatusItems = [];
      this.selectedExpenseTypeItems = [];
      this.selectedBillingStatus = -1;
    });

    this.getClients();
    this.getTasks();
    this.getUsers();

    if (this.moduleId === Modules.ReportInvoice) {
      this.setStatusList();
    }

    if (this.moduleId === Modules.ReportTime) {
      this.getAllJobs();
    }

    if (this.moduleId === Modules.ReportExpense) {
      this.getExpenseTypes();
    }
  }

  setStatusList(): void {
    const filterPipe = new UseEnumValuePipe();
    const fiteredArr = filterPipe.transform(InvoiceFilteredStatus);

    for (let sf of fiteredArr) {
      if (sf.key !== '-1')
        this.statusFilter.push({ universalId: sf.key, name: sf.value });
    }
  }

  clearFilter(): void {
    this.selectedClientItems = [];
    this.selectedTaskItems = [];
    this.selectedJobItems = [];
    this.selectedUserItems = [];
    this.selectedExpenseTypeItems = [];
    this.selectedStatusItems = [];
    this.selectedBillingStatus = -1;
    this.selectedAppliedFilter = {
      selectedClientItems: [],
      selectedTaskItems: [],
      selectedUserItems: [],
      selectedJobItems: [],
      selectedExpenseTypeItems: [],
      selectedStatusItems: [],
      isDetailShow: false,
      billingStatus:-1,
    };

    this.appliedFilter.emit(this.selectedAppliedFilter);
  }

  saveFilter(): void {
    this.selectedAppliedFilter = {
      selectedClientItems: this.selectedClientItems,
      selectedTaskItems: this.selectedTaskItems,
      selectedUserItems: this.selectedUserItems,
      selectedJobItems: this.selectedJobItems,
      selectedExpenseTypeItems: this.selectedExpenseTypeItems,
      selectedStatusItems: this.selectedStatusItems,
      isDetailShow: true,
      billingStatus: this.selectedBillingStatus
    };
    this.appliedFilter.emit(this.selectedAppliedFilter);
  }

  onClientDeSelect(item: any) {
    this.selectedClientItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedClientItems.splice(i, 1);
      }
    });
  }

  onStatusDeSelect(item: any) {
    this.selectedStatusItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedStatusItems.splice(i, 1);
      }
    });
  }

  onDeSelectAllStatus() {
    this.selectedStatusItems = [];
  }

  onSelectAllStatus(items: any) {
    this.selectedStatusItems = items;
  }

  onSelectAllClients(items: any) {
    this.selectedClientItems = items;
  }

  onDeSelectAllClients() {
    this.selectedClientItems = [];
  }

  onTaskDeSelect(item: any) {
    this.selectedTaskItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedTaskItems.splice(i, 1);
      }
    });
  }

  onSelectAllTasks(items: any) {
    this.selectedTaskItems = items;
  }

  onDeSelectAllTasks() {
    this.selectedTaskItems = [];
  }

  onSelectAllUsers(items: any) {
    this.selectedUserItems = items;
  }

  onUserDeSelect(item: any) {
    this.selectedUserItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedUserItems.splice(i, 1);
      }
    });
  }

  onDeSelectAllUsers() {
    this.selectedUserItems = [];
  }

  onSelectAllJobs(items: any) {
    this.selectedJobItems = items;
  }

  onJobDeSelect(item: any) {
    this.selectedJobItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedJobItems.splice(i, 1);
      }
    });
  }

  onDeSelectAllJobs() {
    this.selectedJobItems = [];
  }

  onSelectAllExpenseTypes(items: any) {
    this.selectedExpenseTypeItems = items;
  }

  onExpenseTypeDeSelect(item: any) {
    this.selectedExpenseTypeItems.forEach((element, i) => {
      if (element.universalId === item.universalId) {
        this.selectedExpenseTypeItems.splice(i, 1);
      }
    });
  }

  onDeSelectAllExpenseTypes() {
    this.selectedExpenseTypeItems = [];
  }

  closeFilter(): void {
    this.checkUpdatedFilterList();
    this.triggerCloseFilter.emit();
  }

  checkUpdatedFilterList(): void {
    if (!this.selectedAppliedFilter.selectedClientItems?.length) {
      this.selectedClientItems = [];
    } else if (
      this.selectedAppliedFilter.selectedClientItems.length !==
      this.selectedClientItems.length
    ) {
      this.selectedClientItems = this.selectedAppliedFilter.selectedClientItems;
    }

    if (!this.selectedAppliedFilter.selectedTaskItems?.length) {
      this.selectedTaskItems = [];
    } else if (
      this.selectedAppliedFilter.selectedTaskItems.length !==
      this.selectedTaskItems.length
    ) {
      this.selectedTaskItems = this.selectedAppliedFilter.selectedTaskItems;
    }

    if (!this.selectedAppliedFilter.selectedJobItems?.length) {
      this.selectedJobItems = [];
    } else if (
      this.selectedAppliedFilter.selectedJobItems.length !==
      this.selectedJobItems.length
    ) {
      this.selectedJobItems = this.selectedAppliedFilter.selectedJobItems;
    }

    if (!this.selectedAppliedFilter.selectedExpenseTypeItems?.length) {
      this.selectedExpenseTypeItems = [];
    } else if (
      this.selectedAppliedFilter.selectedExpenseTypeItems.length !==
      this.selectedExpenseTypeItems.length
    ) {
      this.selectedExpenseTypeItems =
        this.selectedAppliedFilter.selectedExpenseTypeItems;
    }

    if (!this.selectedAppliedFilter.selectedUserItems?.length) {
      this.selectedUserItems = [];
    } else if (
      this.selectedAppliedFilter.selectedUserItems.length !==
      this.selectedUserItems.length
    ) {
      this.selectedUserItems = this.selectedAppliedFilter.selectedUserItems;
    }
  }

  getExpenseTypes(): void {
    this.store
      .dispatch(new GetAllExpenseType())
      .pipe(
        tap((res) => {
          this.expenseTypeList = res.expenseType.expenseTypeList;
        })
      )
      .subscribe();
  }

  getClients(): void {
    this.store
      .dispatch(new GetAllClientList())
      .pipe(
        tap((res) => {
          this.clientList = res.client.allClient;
        })
      )
      .subscribe();
  }

  getTasks(): void {
    this.store
      .dispatch(new GetAllTasks())
      .pipe(
        tap((res) => {
          this.taskList = res.task.allTasks;
        })
      )
      .subscribe();
  }

  getUsers(): void {
    this.store
      .dispatch(new GetAllUsers())
      .pipe(
        tap((res) => {
          let userList = res.user.allUsers;
          let temp: any = [];
          userList.forEach((element) => {
            temp.push({
              universalId: element.universalId,
              name: element.fullName,
            });
          });
          this.userList = temp;
        })
      )
      .subscribe();
  }

   getBusinessInvoice(): void {
        this.store.dispatch(new GetBusinessInvoice()).subscribe(() => {
          const invoiceSettings = this.store.selectSnapshot(SettingsState.getBusinessInvoice);
          this.invoiceRateSource = invoiceSettings?.invoiceRateSource;
        });
      }

  getAllJobs(): void {
    this.store
      .dispatch(new GetAllJobs())
      .pipe(
        tap((res) => {
          this.jobList = res.job.allJobs;
        })
      )
      .subscribe();
  }
}
