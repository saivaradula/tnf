import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import {
  CommonNotificationText,
  ConfirmationType,
  ExportAction,
  ModuleName,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import { MainListParameters } from '@app/core/models';
import { CommonService, InvoicesService } from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  ExportInvoicePaymentToPDF,
  GetInvoicePaymentsDetailList,
  InvoiceState,
  SendPaymentReceipt,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { MY_DATE_FORMATS } from '../invoice-basic-info/invoice-basic-info.component';

@Component({
  selector: 'app-invoice-payment',
  templateUrl: './invoice-payment.component.html',
  styleUrls: ['./invoice-payment.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class InvoicePaymentComponent {
  commonNotificationText = CommonNotificationText;
  displayedColumns: string[] = ['paymentDate', 'amount', 'method'];
  exportAction = ExportAction;
  selectedRowIndex = -1;

  @Select(InvoiceState.getInvoicePayments)
  invoicePaymentData$: Observable<Array<any>>;

  @Select(InvoiceState.getInvoicePaymentsDataLength)
  invoicePaymentDetailsLength$: Observable<number>;

  listParameters: MainListParameters = new MainListParameters();

  @ViewChild(MatSort) sort: MatSort;

  @Input() invoiceId: Guid;

  @Output()
  readonly onEditClick = new EventEmitter<any>();

  constructor(
    private store: Store,
    public dialog: MatDialog,
    private invoiceService: InvoicesService,
    private commonService: CommonService
  ) {}

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
  }

  getParamter(): any {
    const queryParams = {
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      universalId: this.invoiceId,
    };

    return queryParams;
  }

  getList(): void {
    this.store
      .dispatch(new GetInvoicePaymentsDetailList(this.getParamter()))
      .subscribe();
  }

  onEditPayment(element: any): void {
    this.onEditClick.emit(element.universalId);
  }

  onDeletePayment(element): void {
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          universalId: element.universalId,
          type: ConfirmationType.recordPaymentDelete,
          moduleName: ModuleName.RecordPayment,
          headerText: NotificationHeader.deleteInvoiceRecordPayment,
          detailText: NotificationDetails.deleteRecordPaymentText,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        this.getList();

        if (result) {
          this.invoiceService.paymentDelete.next(true);
        }
      });
  }

  exportInvoicePaymentToPDF(element: any, exportAction: ExportAction): void {
    this.store
      .dispatch(
        new ExportInvoicePaymentToPDF(element.universalId, exportAction)
      )
      .subscribe();
  }

  onSendReceipt(element: any): void {
    this.store.dispatch(new SendPaymentReceipt(element.universalId)).subscribe(
      (res) => {
        if (res.invoice.isSendPayment) {
          this.commonService.onSuccess(NotificationTextMessage.successMessage);
        } else {
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }
      },
      (error) =>
        this.commonService.onFailure(NotificationTextMessage.errorMessage)
    );
  }

  onButtonClick(i): void {
    this.selectedRowIndex = i;
  }

  allowCloseOnClickOut(): void {
    this.selectedRowIndex = -1;
  }
}
