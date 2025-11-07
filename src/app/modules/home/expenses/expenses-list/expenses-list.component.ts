import { DatePipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Injector,
  Output,
  ViewChild,
} from '@angular/core';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import {
  ActionType,
  CommonNotificationText,
  ConfirmationType,
  ExpenseAction,
  ExpenseStatus,
  ExportType,
  ModuleHeaderText,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  ExpenseDataFromHeader,
  ExpenseSubmitData,
  Expenses,
  ExpensesParameters,
  ExpensesSummary,
  GlobalComponent,
  MainListParameters,
} from '@app/core/models';
import {
  CommonService,
  HighlightRow,
  NotificationService,
} from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import { EmailComponent } from '@app/core/shared/components/common/email/email.component';
import { ExpenseState, Export, GetExpenseDetailList } from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { TimeExpenseConfirmationComponent } from '../../common/time-expense-confirmation/time-expense-confirmation.component';

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-expenses-list',
  templateUrl: './expenses-list.component.html',
  styleUrls: ['./expenses-list.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class ExpensesListComponent {
  @Select(ExpenseState.totalRecord)
  totalRecord$: Observable<number>;

  @Select(ExpenseState.isDataAvailable)
  isDataAvailable$: Observable<boolean>;

  closeMenu = false;
  expenseIds: Array<string>;
  isRegularUser = this.globalComponent.isRegularUser();
  dataSource = new MatTableDataSource();
  showButton = false;
  listParameters: MainListParameters = new MainListParameters();
  isAllSelected = false;
  expenseList: Expenses[];
  ids?: Array<Guid>;
  totalSelectedRecords = 0;
  commonNotificationText = CommonNotificationText;
  moduleId = Modules.Expenses;
  moduleName = ModuleName.Expenses;
  expenseDataFromHeader: ExpenseDataFromHeader;
  expensesParameters: ExpensesParameters;
  expensesSummary: ExpensesSummary;
  expenseStatus = ExpenseStatus;
  expenseAction: ExpenseAction;
  status: ExpenseStatus;
  expenseData: ExpenseSubmitData[] = [];
  moduleHeaderText = ModuleHeaderText.Expenses;

  headerText = '';
  detailText = '';
  showPaginator = true;
  isRowHighlighted = false;

  displayedColumns: string[] = [
    'expenseCode',
    'expenseTypeName',
    'clientName',
    'taskName',
    'userFullName',
    'expenseDate',
    'isBillable',
    'totalPrice',
    'status',
  ];

  @ViewChild(MatSort) sort: MatSort;

  @Output()
  readonly toggleTopList = new EventEmitter<boolean>();

  commonService: CommonService;
  store: Store;
  datepipe: DatePipe;
  dialog: MatDialog;
  notifier: NotificationService;
  spinner: NgxSpinnerService;
  highlightRow: HighlightRow;

  constructor(
    private globalComponent: GlobalComponent,
    public injector: Injector
  ) {
    this.commonService = this.injector.get<CommonService>(CommonService);
    this.store = this.injector.get<Store>(Store);
    this.datepipe = this.injector.get<DatePipe>(DatePipe);
    this.dialog = this.injector.get<MatDialog>(MatDialog);
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
  }

  highlightRecord(): void {
    if (this.highlightRow.mainListHighlighted.moduleId === this.moduleId) {
      this.listParameters.sortBy = this.highlightRow.mainListHighlighted.sortBy;
      this.listParameters.sortOrder = false;
      this.getList(this.expenseDataFromHeader, true);
    } else {
      this.getList(this.expenseDataFromHeader, false);
    }
  }

  getList(data: any, isRowHighlighted?: boolean): void {
    if (data) {
      this.store
        .dispatch(new GetExpenseDetailList(this.getParameters(data)))
        .pipe(
          tap(() => {
            this.isRowHighlighted = isRowHighlighted!;
          })
        )
        .subscribe((res) => {
          this.expenseList = res.expense.expenseList.data;
          this.expensesSummary = res.expense.expenseList;
        });
    }
  }

  getParameters(data: any): any {
    this.spinner.show();

    this.expensesParameters = {
      userId: data.userId,
      expenseTypeId: data.expenseTypeId,
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      startDate:
        this.datepipe.transform(data?.startDate, 'yyyy-MM-dd')?.toString() ??
        '',
      endDate:
        this.datepipe.transform(data?.endDate, 'yyyy-MM-dd')?.toString() ?? '',
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: data.search,
      dateFilter: data.dateFilter,
      status: +data.expenseStatus,
    };

    return this.expensesParameters;
  }

  getDataFromHeader(data: any): void {
    this.expenseDataFromHeader = data;
    if (data.isFromInit) {
      this.highlightRecord();
    } else {
      this.getList(this.expenseDataFromHeader, false);
    }
  }

  selectAll(event: any): void {
    this.expenseList.forEach((x) => (x.isSelected = event.checked));
    this.showFooter();
  }

  onCheckBoxSelected(element: any, event: any): void {
    element.isSelected = event.checked;

    this.isAllSelected = this.expenseList.every(
      (item: any) => item.isSelected === true
    );

    this.showFooter();
  }

  showFooter(): void {
    this.getSelectedIds();
    this.totalSelectedRecords = this.ids!.length;
  }

  getSelectedIds(data?: any): void {
    this.ids = [];

    if (data === undefined) {
      this.expenseList.forEach((x) =>
        x.isSelected
          ? this.ids!.push(x.universalId!)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.ids.push(data.universalId);
    }
  }

  export(data, format?: number, isPrint?: boolean): void {
    this.getSelectedIds();

    if (this.expenseList.length > 0) {
      this.spinner.show();
      const exportParams = {
        format: data.format ? data.format : format,
        filter: data.filter,
        isPrint,
        universalIds: this.ids,
        ids: this.ids,
        userId: data.userId,
        expenseTypeId: data.expenseTypeId,
        pageNumber: this.listParameters.pageNumber,
        pageSize: this.listParameters.pageSize,
        startDate:
          this.datepipe.transform(data?.startDate, 'yyyy-MM-dd')?.toString() ??
          '',
        endDate:
          this.datepipe.transform(data?.endDate, 'yyyy-MM-dd')?.toString() ??
          '',
        sortBy: this.listParameters.sortBy,
        sortOrder: this.listParameters.sortOrder,
        search: data.search,
        dateFilter: data.dateFilter,
        status: +data.expenseStatus,
      };

      this.store.dispatch(new Export(exportParams, this.moduleId)).subscribe(
        () => {
          this.spinner.hide();
        },
        (error) => {
          this.spinner.hide();
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      );
      this.deSelectAll();
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.noRecordFoundText
      );
    }
  }

  sorting(sortBy: string, sortOrder: string): void {
    if (sortOrder) {
      this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
      this.listParameters.sortBy = sortBy;
    } else {
      this.listParameters.sortOrder = true;
      this.listParameters.sortBy = '';
    }
    this.getList(this.expenseDataFromHeader);
    this.deSelectAll();
  }

  menuToggle(): void {
    this.closeMenu = !this.closeMenu;
    this.toggleTopList.emit(this.closeMenu);
  }

  getActionType(actionType: any, data: any): void {
    switch (actionType) {
      case ActionType.Edit:
        this.commonService.onEditRouting(this.moduleId, data.universalId);
        break;

      case ActionType.Delete:
        this.onDeleteClick(data);
        break;

      case ActionType.Email:
        this.onEmailClick(data.universalId);
        break;

      case ActionType.Reminder:
      case ActionType.Submit:
      case ActionType.Approve:
      case ActionType.Reject:
      case ActionType.WithdrawApproval:
        this.updateExpenseStatus(actionType, data.universalId);
        break;
    }
  }

  onDeleteClick(data?: any): void {
    this.getSelectedIds(data);
    let detailText: string = '';
    if (data === undefined) {
      detailText = `${NotificationDetails.deleteAllDetailText}`;
    } else {
      const expenseCode = data !== undefined ? data.expenseCode : '';
      detailText = `${NotificationDetails.deleteDetailText} ${expenseCode} ${NotificationDetails.questionMark}`;
    }

    if (this.ids!.length > 0) {
      this.dialog
        .open(ConfirmationBoxComponent, {
          data: {
            ids: this.ids,
            type: ConfirmationType.Delete,
            moduleName: ModuleName.ExpenseType,
            moduleId: this.moduleId,
            headerText: NotificationHeader.deleteConfirmation,
            totalNumberOfRecordSelected: this.ids!.length,
            detailText: detailText,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          this.deSelectAll();
          this.getList(this.expenseDataFromHeader);
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToDelete
      );
    }
  }

  deSelectAll(): void {
    this.expenseList.forEach((x) => (x.isSelected = false));
    this.isAllSelected = false;
    this.totalSelectedRecords = 0;
    this.ids = [];
  }

  printClick(data): void {
    this.export(data, ExportType.PDF, true);
  }

  cancelSelectionClick(): void {
    this.deSelectAll();
  }

  setPopupData(actionType: ActionType): void {
    this.headerText = '';
    this.detailText = '';
    switch (actionType) {
      case ActionType.Reminder:
        this.headerText = NotificationHeader.sendReminderToSubmit;
        this.detailText =
          NotificationDetails.sendReminderOnSubmitExpenseDetailText;
        this.status = ExpenseStatus.Unsubmitted;
        this.expenseAction = ExpenseAction.Reminder;
        break;

      case ActionType.Submit:
        this.headerText = NotificationHeader.submitExpenseConfirmation;
        this.detailText = NotificationDetails.submitExpenseDetailText;
        this.status = ExpenseStatus.Unsubmitted;
        this.expenseAction = ExpenseAction.Submitted;
        break;

      case ActionType.Approve:
        this.headerText = NotificationHeader.approvalConfirmation;
        this.detailText = NotificationDetails.approveExpenseDetailText;
        this.status = ExpenseStatus.PFA;
        this.expenseAction = ExpenseAction.Approved;
        break;

      case ActionType.Reject:
        this.headerText = NotificationHeader.rejectionConfirmation;
        this.detailText = NotificationDetails.rejectExpenseDetailText;
        this.status = ExpenseStatus.PFA;
        this.expenseAction = ExpenseAction.Reject;
        break;

      case ActionType.WithdrawApproval:
        this.headerText = NotificationHeader.withdrawApprovalConfirmation;
        this.detailText = NotificationDetails.withdrawApprovalExpenseDetailText;
        this.status = ExpenseStatus.Approved;
        this.expenseAction = ExpenseAction.Unsubmitted;
        break;

      default:
        break;
    }
  }

  dataSubmit(id?: Guid): void {
    this.ids = [];
    this.expenseData = [];

    if (id === undefined) {
      this.expenseList.forEach((x) =>
        x.isSelected
          ? this.ids!.push(x.universalId!)
          : (Guid.EMPTY as unknown as Guid)
      );
    } else {
      this.ids.push(id);
    }

    this.expenseData.push({
      startDate: this.expensesParameters.startDate!,
      endDate: this.expensesParameters.endDate!,
      expenseIds: this.ids,
    });
  }

  updateExpenseStatus(actionType: ActionType, id?: Guid): void {
    this.dataSubmit(id);
    this.setPopupData(actionType);
    if (this.expenseList.length > 0) {
      this.dialog
        .open(TimeExpenseConfirmationComponent, {
          data: {
            expenseData: this.expenseData,
            status: this.status,
            expenseAction: this.expenseAction,
            moduleId: this.moduleId,
            headerText: this.headerText,
            totalNumberOfRecordSelected: this.expenseData.length,
            detailText: this.detailText,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.deSelectAll();
            this.getList(this.expenseDataFromHeader);
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToReminder
      );
    }
  }

  togglePaginator(val: any): void {
    this.showPaginator = val;
  }

  pageChanged(pageIndex: number): void {
    if (this.listParameters.pageNumber !== pageIndex) {
      this.listParameters.pageNumber = pageIndex;
      this.getList(this.expenseDataFromHeader);
    }
  }

  pageSizeVal(val: any): void {
    this.listParameters.pageNumber = 1;
    this.listParameters.pageSize = val;
    this.getList(this.expenseDataFromHeader);
  }

  onEmailClick(id?: any): void {
    this.dataSubmit(id);

    if (this.expenseList.length > 0) {
      this.dialog
        .open(EmailComponent, {
          data: {
            emailData: this.expenseData,
            moduleId: this.moduleId,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.deSelectAll();
            this.getList(this.expenseDataFromHeader);
          }
        });
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.selectOneOrMoreRecordToReminder
      );
    }
  }
}
