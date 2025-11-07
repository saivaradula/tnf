import { DOCUMENT } from '@angular/common';
import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  Inject,
} from '@angular/core';
import {
  FormGroup,
  UntypedFormBuilder,
  FormControl,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NotificationHeader, NotificationTextMessage } from '@app/core/enums';
import { PaymentDueTerms } from '@app/core/models';
import { PaymentDueService, NotificationService } from '@app/core/services';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-add-payment-due-terms',
  templateUrl: './add-payment-due-terms.component.html',
  styleUrls: ['./add-payment-due-terms.component.scss'],
})
export class AddPaymentDueTermsComponent implements OnInit {
  paymentDueTermForm: FormGroup;
  isFormSubmitted = false;
  termId: number;
  dueTermsData: PaymentDueTerms;

  @Input()
  openPaymentDue: Observable<void>;

  @Output()
  readonly closePopup = new EventEmitter<void>();

  @Output()
  readonly triggerBackInvoice = new EventEmitter<void>();

  @Output()
  readonly reloadPaymentDropdown = new EventEmitter<void>();

  constructor(
    private formBuilder: UntypedFormBuilder,
    private paymentDueService: PaymentDueService,
    private notifier: NotificationService,
    @Inject(DOCUMENT) private document: Document,
    private router: Router
  ) {}

  openDrawer(): void {
    this.document.body.style.overflow = 'hidden';
  }

  closeDrawer(): void {
    this.document.body.style.overflow = 'initial';
  }

  ngOnInit(): void {
    this.paymentDueTermForm = this.formBuilder.group({
      name: new FormControl<string | null>('', Validators.required),
      dueDays: new FormControl<number | null>(0),
      dueMonthDay: new FormControl<string | null>('1'),
      dueType: new FormControl<string | null>('0'),
    });
  }

  get getFormControls(): any {
    return this.paymentDueTermForm.controls;
  }

  getDueValue(event): void {
    this.paymentDueTermForm.controls.dueType.setValue(event.value);
  }

  onSubmit(): void {
    this.isFormSubmitted = true;
    if (this.paymentDueTermForm.invalid) {
      return;
    }

    this.isFormSubmitted = false;

    this.dueTermsData = {
      universalId: this.termId,
      name: this.paymentDueTermForm.controls.name.value,
      dueInDays:
        this.paymentDueTermForm.controls.dueDays.value === ''
          ? 0
          : this.paymentDueTermForm.controls.dueDays.value,
      dueByDaysOfMonth:
        this.paymentDueTermForm.controls.dueMonthDay.value === ''
          ? 0
          : this.paymentDueTermForm.controls.dueMonthDay.value,
      dueType: this.paymentDueTermForm.controls.dueType.value,
    };
    this.paymentDueService
      .createPaymentDueTerms(this.dueTermsData)
      .subscribe((res) => {
        this.paymentDueTermForm.reset();
        this.paymentDueTermForm.patchValue({
          dueDays: 0,
          dueMonthDay: '1',
        });
        this.reloadPaymentDropdown.emit();
        this.notifier.success(
          NotificationHeader.success,
          NotificationTextMessage.paymentAddedSucessfully
        );
      });
  }

  onCancel(): void {
    this.paymentDueTermForm.reset();
  }

  backToInvoiceSettings(): void {
    this.triggerBackInvoice.emit();
  }
}
