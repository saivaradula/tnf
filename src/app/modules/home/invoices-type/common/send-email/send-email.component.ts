import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  UntypedFormBuilder,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  EmailTemplate,
  ModuleHeaderText,
  Modules,
  NotificationTextMessage,
} from '@app/core/enums';
import { InvoiceEmailModel, ProviderAccountModel } from '@app/core/models';
import { CommonService } from '@app/core/services';
import {
  GetAllIntegratedMailIds,
  GetEstimateTemplate,
  GetInvoiceTemplate,
  SendEstimateEmail,
  SendInvoiceEmail,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-send-email',
  templateUrl: './send-email.component.html',
  styleUrls: ['./send-email.component.scss'],
})
export class SendEmailComponent implements OnInit {
  isShowLoader: boolean = true;
  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  sendEmailForm: FormGroup;
  emailData: InvoiceEmailModel;
  emailTemplate: InvoiceEmailModel;
  fromList: Array<ProviderAccountModel>;

  message: string;
  getMessageVal: string;
  module: string;
  moduleId: number;
  sendACopy = false;
  isFormSubmitted = false;
  isGmailSelected = false;
  templateId: number;

  @Input() getModuleId: number;

  @Input() universalId: Guid;

  @Output()
  readonly onCloseClick = new EventEmitter<any>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private store: Store,
    private formBuilder: UntypedFormBuilder,
    private spinner: NgxSpinnerService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.setForm();

    this.moduleId = this.getModuleId;
    switch (this.moduleId) {
      case Modules.Estimate:
        this.module = ModuleHeaderText.Estimates;
        break;

      case Modules.Invoice:
        this.module = ModuleHeaderText.Invoices;
        break;

      default:
        break;
    }

    this.getTemplate();
  }

  getTemplate(): void {
    this.spinner.show();
    let actionName;
    switch (this.moduleId) {
      case Modules.Estimate:
        this.templateId = EmailTemplate.EstimateEmailTemplate;
        actionName = GetEstimateTemplate;
        break;

      case Modules.Invoice:
        this.templateId = EmailTemplate.InvoiceEmailTemplate;
        actionName = GetInvoiceTemplate;
        break;

      default:
        break;
    }

    if (actionName !== undefined) {
      this.store
        .dispatch(new actionName(this.universalId, this.templateId))
        .subscribe(
          (res) => {
            this.spinner.hide();
            switch (this.moduleId) {
              case Modules.Estimate:
                this.emailTemplate = res.estimates.emailTemplateData;
                break;

              case Modules.Invoice:
                this.emailTemplate = res.invoice.emailTemplateData;
                break;

              default:
                break;
            }
            this.updateForm();
          },
          (error) => this.errorMessage()
        );
    }
  }

  onBackClick() {
    this.onCloseClick.emit();
  }

  bindFrom(): void {
    this.store
      .dispatch(new GetAllIntegratedMailIds())
      .pipe(
        tap((res) => {
          this.fromList = res.common.allEmails;
          if (this.fromList && this.fromList.length > 0) {
            this.sendEmailForm.controls.from.setValue(
              this.fromList
                .filter((x) => x.isDefault)
                .map((x) => x.universalId)[0]
            );
          }
        })
      )
      .subscribe();
  }

  fromData() {
    const fromAccoundId =
      this.fromList?.length > 0
        ? this.fromList.filter((x) => x.isDefault).map((x) => x.universalId)[0]
        : '';
    return this.emailTemplate.providerAccountId &&
      this.emailTemplate.providerAccountId !== this.defaultUniversalId
      ? this.emailTemplate.providerAccountId
      : fromAccoundId;
  }

  updateForm(): void {
    this.sendEmailForm.patchValue({
      subject: this.emailTemplate.subject,
      to: this.emailTemplate.toEmail?.toString(),
      from: this.fromData(),
      isSendFromCapium: this.emailTemplate.isSendFromCapium ? '0' : '1',
    });
    this.sendACopy = this.emailTemplate.sendCopyToSelf ?? false;
    this.message = this.emailTemplate.message ?? '';
    this.isGmailSelected = !this.emailTemplate.isSendFromCapium;
  }

  setForm(): void {
    this.sendEmailForm = this.formBuilder.group({
      subject: new FormControl<string | null>(''),
      to: new FormControl<string | null>('', [
        Validators.required,
        this.validateCommaSeperatedEmail,
      ]),
      from: new FormControl<string | null>(''),
      isSendFromCapium: new FormControl<string | null>('0'),
    });
    this.bindFrom();
  }

  validateCommaSeperatedEmail = (
    control: AbstractControl
  ): { [key: string]: any } | null => {
    const emails = control.value.split(',').map((e) => e.trim());
    const forbidden = emails.some((sentTo) =>
      Validators.email(new FormControl(sentTo))
    );
    return forbidden ? { toAddress: { value: control.value } } : null;
  };

  onCancel(): void {
    this.getTemplate();
    this.isFormSubmitted = false;
    this.message = '';
  }

  onMessageChange(event: any): void {
    this.getMessageVal = event.innerHTML;
  }

  onCheckboxChange(event: any): void {
    this.sendACopy = event.checked;
  }

  onSelectionChange(event: any): void {
    this.isGmailSelected = event.value === '1';
  }

  successMessage(): void {
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
    this.onCloseClick.emit();
  }

  errorMessage(): void {
    this.commonService.onFailure(NotificationTextMessage.errorMessage);
  }

  dataSubmit(): boolean {
    this.spinner.show();
    try {
      const fromEmail = this.sendEmailForm.controls.from.value
        ? this.sendEmailForm.controls.from.value
        : this.defaultUniversalId;
      this.emailData = {
        message: this.getMessageVal ?? this.message,
        subject: this.sendEmailForm.controls.subject.value,
        toEmail: this.sendEmailForm.controls.to.value.split(','),
        isSendFromCapium:
          this.sendEmailForm.controls.isSendFromCapium.value === '0',
        sendCopyToSelf: this.sendACopy,
        templateId: this.templateId,
        entityId: this.universalId,
        providerAccountId:
          this.sendEmailForm.controls.isSendFromCapium.value === '0'
            ? this.defaultUniversalId
            : fromEmail,
        id:
          this.sendEmailForm.controls.isSendFromCapium.value === '0'
            ? 0
            : this.sendEmailForm.controls.from.value,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onSend(): void {
    if (this.sendEmailForm.invalid) {
      this.commonService.addValidation(this.sendEmailForm);
      if (
        this.sendEmailForm.controls.to.value !== '' &&
        this.sendEmailForm.controls.to.invalid
      ) {
        this.commonService.onFailure(NotificationTextMessage.invalidEmailIds);
      } else {
        this.commonService.onFailure(NotificationTextMessage.validationMessage);
      }
    } else {
      if (this.dataSubmit()) {
        let actionName;
        switch (this.moduleId) {
          case Modules.Estimate:
            actionName = SendEstimateEmail;
            break;

          case Modules.Invoice:
            actionName = SendInvoiceEmail;
            break;

          default:
            break;
        }

        if (actionName !== undefined) {
          this.sendEmail(actionName);
        }
      }
    }
  }

  sendEmail(actionName): void {
    this.store.dispatch(new actionName(this.emailData)).subscribe(
      (res) => {
        this.spinner.hide();
        let isSendEmail;
        switch (this.moduleId) {
          case Modules.Estimate:
            isSendEmail = res.estimates.isSendEmail;
            break;

          case Modules.Invoice:
            isSendEmail = res.invoice.isSendEmail;
            break;

          default:
            break;
        }
        if (isSendEmail) {
          this.successMessage();
        } else {
          this.errorMessage();
        }
      },
      (error) => this.errorMessage()
    );
  }
}
