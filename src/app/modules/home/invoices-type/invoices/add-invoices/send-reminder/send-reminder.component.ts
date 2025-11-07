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
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EmailTemplate, NotificationTextMessage } from '@app/core/enums';
import { InvoiceEmailModel } from '@app/core/models';
import { CommonService } from '@app/core/services';
import {
  GetInvoiceTemplate,
  InvoiceState,
  SendInvoiceEmail,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-send-reminder',
  templateUrl: './send-reminder.component.html',
  styleUrls: ['./send-reminder.component.scss'],
})
export class SendReminderComponent implements OnInit {
  sendReminderForm: FormGroup;
  defaultGuidValue = Guid.EMPTY as unknown as Guid;
  emailData: InvoiceEmailModel;
  emailTemplate: InvoiceEmailModel;
  suggestedLabel: Array<any>;
  toEmail: Array<string>;
  message: string;
  getMessageVal: string;
  sendACopy = false;
  isDirty: boolean = true;

  @Input()
  invoiceId: Guid;

  @Output()
  readonly onCloseClick = new EventEmitter<any>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private formBuilder: UntypedFormBuilder,
    private store: Store,
    private spinner: NgxSpinnerService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getTemplate();
  }

  getTemplate(): void {
    this.spinner.show();
    this.store
      .dispatch(
        new GetInvoiceTemplate(
          this.invoiceId,
          EmailTemplate.ManualInvoiceReminderTemplate
        )
      )
      .pipe(
        tap(
          (res) => {
            this.emailTemplate = this.store.selectSnapshot(
              InvoiceState.getInvoiceTemplate
            );
            this.updateForm();
          },
          (error) => {
            this.spinner.hide();
          }
        )
      )
      .subscribe();
  }

  onBackClick() {
    this.onCloseClick.emit();
  }

  updateForm(): void {
    this.sendReminderForm.patchValue({
      subject: this.emailTemplate.subject,
      to: this.emailTemplate.toEmail?.toString(),
    });

    this.sendACopy = this.emailTemplate.sendCopyToSelf ?? false;
    this.message = this.emailTemplate.message ?? '';
  }

  onCheckboxChange(event: any): void {
    this.sendACopy = event.checked;
  }

  setForm(): void {
    this.sendReminderForm = this.formBuilder.group({
      subject: new FormControl<string | null>(''),
      to: new FormControl<string | null>('', Validators.required),
    });
  }

  onCancel(): void {
    this.message = '';
    this.setForm();
    this.getTemplate();
  }

  onMessageChange(event: any): void {
    this.getMessageVal = event.innerHTML;
  }

  dataSubmit() {
    this.spinner.show();

    try {
      this.emailData = {
        message: this.getMessageVal ?? this.message,
        subject: this.sendReminderForm.controls.subject.value,
        toEmail: this.sendReminderForm.controls.to.value.split(','),
        sendCopyToSelf: this.sendACopy,
        templateId: EmailTemplate.ManualInvoiceReminderTemplate,
        entityId: this.invoiceId,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onSend(): void {
    if (this.sendReminderForm.invalid) {
      this.commonService.addValidation(this.sendReminderForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      const toEmail = this.sendReminderForm.controls.to.value;
      if (toEmail.indexOf(';') > 0) {
        this.commonService.addValidation(this.sendReminderForm);
        this.commonService.onFailure(
          NotificationTextMessage.seperateEmailMessage
        );
        return;
      }

      if (this.dataSubmit()) {
        this.store.dispatch(new SendInvoiceEmail(this.emailData)).subscribe(
          (res) => {
            if (res.invoice.isSendEmail) {
              this.commonService.onSuccess(
                NotificationTextMessage.successMessage
              );
              this.onCloseClick.emit();
            } else {
              this.commonService.onFailure(
                NotificationTextMessage.errorMessage
              );
            }
          },
          (error) => {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        );
      }
    }
  }
}
