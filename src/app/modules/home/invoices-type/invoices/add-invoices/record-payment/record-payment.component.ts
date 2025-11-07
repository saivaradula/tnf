import { DecimalPipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  UntypedFormBuilder,
  Validators,
} from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NotificationTextMessage } from '@app/core/enums';
import { InvoicePaymentModel, PaymentMethod } from '@app/core/models';
import { CommonService } from '@app/core/services';
import {
  GetAmountDue,
  GetPaymentMethodList,
  PaymentMethodState,
  SaveInvoicePayment,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MY_DATE_FORMATS } from '../invoice-basic-info/invoice-basic-info.component';

@Component({
  selector: 'app-record-payment',
  templateUrl: './record-payment.component.html',
  styleUrls: ['./record-payment.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class RecordPaymentComponent implements OnInit {
  paymentForm: FormGroup;
  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  paymentId = this.defaultGuidValue;
  amountDue = 0;
  paymentMethodList: PaymentMethod[];
  invoicePaymentData: InvoicePaymentModel;
  dueAmount = 0;
  preAmount: number;
  recordPaymentSubscription: Subscription;
  isDirty: boolean = true;

  @Output()
  readonly onCloseClick = new EventEmitter<any>();

  @Output()
  readonly triggerInvoiceRecentHistory = new EventEmitter<any>();

  @Input()
  invoiceId: Guid;

  @Input() triggerInvoiceRecordPaymentData: Observable<any>;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private store: Store,
    private decimalPipe: DecimalPipe,
    private spinner: NgxSpinnerService,
    private commonService: CommonService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getAmountDue();
    this.getPaymentMethods();
    this.recordPaymentSubscription =
      this.triggerInvoiceRecordPaymentData.subscribe((res) => {
        if (res) {
          this.editForm(res);
        }
      });
  }

  ngOnDestroy(): void {
    this.recordPaymentSubscription?.unsubscribe();
  }

  onBackClick() {
    this.onCloseClick.emit();
  }

  editForm(res): void {
    this.paymentId = res.universalId;
    this.preAmount = res.amount;
    this.paymentForm.patchValue({
      paymentDate: res.paymentDate ?? new Date(),
      amount: res.amount ?? null,
      paymentMethod: res.paymentMethodId ?? 1,
      sendReceipt: res.isSendReceiptToClient ?? false,
      amountDue: res.amountDue ?? null,
    });
  }

  getAmountDue(): void {
    this.store.dispatch(new GetAmountDue(this.invoiceId)).subscribe((res) => {
      this.paymentForm.controls.amountDue.setValue(res.invoice.dueAmount);
      this.amountDue = res.invoice.dueAmount;
    });
  }

  setForm(): void {
    this.paymentForm = this.formBuilder.group({
      paymentDate: new FormControl<Date | null>(new Date()),
      amountDue: new FormControl<number | null>(0, Validators.required),
      amount: new FormControl<string | null>('', Validators.required),
      paymentMethod: new FormControl<number | null>(1),
      sendReceipt: new FormControl<boolean>(false),
    });
  }

  getPaymentMethods(): void {
    this.store
      .dispatch(new GetPaymentMethodList())
      .pipe(
        tap(() => {
          this.paymentMethodList = this.store.selectSnapshot(
            PaymentMethodState.getPaymentMethod
          );
        })
      )
      .subscribe();
  }

  onCancel(): void {
    this.getAmountDue();
    this.setForm();
  }

  dataSubmit(): boolean {
    this.spinner.show();

    try {
      this.invoicePaymentData = {
        universalId: this.paymentId,
        invoiceId: this.invoiceId,
        paymentDate: this.paymentForm.controls.paymentDate.value,
        amount: this.paymentForm.controls.amount.value,
        paymentMethodId: this.paymentForm.controls.paymentMethod.value,
        isSendReceiptToClient: this.paymentForm.controls.sendReceipt.value,
        amountDue: this.paymentForm.controls.amountDue.value,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onAmountChange(event: any): void {
    if (this.paymentForm.controls.amount.value > this.amountDue) {
      return;
    }

    let amount = 0;
    if (this.paymentId !== this.defaultGuidValue) {
      //edit
      amount =
        Number(this.amountDue) +
        Number(this.preAmount) -
        Number(event.currentTarget.value.replace(/,/g, ''));
    } else {
      //add
      amount =
        Number(this.amountDue) -
        Number(event.currentTarget.value.replace(/,/g, ''));
    }
    if (this.amountDue > 0) {
      const tempAmount = this.decimalPipe
        .transform(amount, '1.2-2')
        ?.replace(/,/g, '');
      amount = Number(tempAmount);
      this.paymentForm.controls.amountDue.setValue(Number(amount));
    }
  }

  onSubmitPayment(): void {
    if (this.paymentForm.invalid) {
      this.commonService.addValidation(this.paymentForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else if (this.paymentForm.controls.amount.value > this.amountDue) {
      return;
    } else {
      if (this.dataSubmit()) {
        this.store
          .dispatch(new SaveInvoicePayment(this.invoicePaymentData))
          .subscribe(
            (res) => {
              if (res.invoice.paymentId.data !== this.defaultGuidValue) {
                this.paymentId = res.invoice.paymentId.data;
                this.triggerInvoiceRecentHistory.next();
                this.onCloseClick.emit();
                this.commonService.onSuccess(
                  NotificationTextMessage.successMessage
                );

                this.ngOnInit();
              } else {
                this.commonService.onFailure(
                  NotificationTextMessage.errorMessage
                );
              }
            },
            (error) =>
              this.commonService.onFailure(NotificationTextMessage.errorMessage)
          );
      }
    }
  }
}
