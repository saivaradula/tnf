import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  FormControl,
  Validators,
} from '@angular/forms';
import { NotificationHeader, NotificationTextMessage } from '@app/core/enums';
import { SaveImportRequestModel } from '@app/core/models';
import { NotificationService } from '@app/core/services';
import { SaveModuleRequest } from '@app/core/store';
import { Store } from '@ngxs/store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-import-sales-team',
  templateUrl: './import-sales-team.component.html',
  styleUrls: ['./import-sales-team.component.scss'],
})
export class ImportSalesTeamComponent implements OnInit {
  sendForm: FormGroup;
  isFormSubmitted = false;
  requestModel: SaveImportRequestModel;

  @Input()
  triggerSend: Observable<any>;

  @Input()
  triggerCancelSend: Observable<any>;

  @Output()
  readonly triggerCloseClick = new EventEmitter<any>();

  constructor(
    private formBuilder: FormBuilder,
    private store: Store,
    private notifier: NotificationService
  ) {}

  ngOnInit(): void {
    this.setForm();

    this.triggerSend.subscribe(() => {
      this.onSend();
    });

    this.triggerCancelSend.subscribe(() => {
      this.onCancel();
    });
  }

  setForm(): void {
    this.sendForm = this.formBuilder.group({
      customerId: new FormControl<string | null>('', Validators.required),
      customerName: new FormControl<string | null>('', Validators.required),
      moduleName: new FormControl<string | null>('', Validators.required),
      emailId: new FormControl<string | null>('', [
        Validators.required,
        Validators.pattern(
          '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,4}$'
        ),
      ]),
      phoneNo: new FormControl<string | null>('', Validators.required),
      message: new FormControl<string | null>(''),
    });
  }

  onCloseClick(): void {
    this.triggerCloseClick.emit();
  }

  dataSubmit(): void {
    this.isFormSubmitted = true;

    if (this.sendForm.invalid) {
      return;
    }

    this.isFormSubmitted = false;

    this.requestModel = {
      customerId: this.sendForm.controls.customerId.value,
      customerName: this.sendForm.controls.customerName.value,
      moduleName: this.sendForm.controls.moduleName.value,
      email: this.sendForm.controls.emailId.value,
      phone: this.sendForm.controls.phoneNo.value,
      message: this.sendForm.controls.message.value,
    };
  }

  onSend(): void {
    this.dataSubmit();

    if (!this.isFormSubmitted) {
      this.store.dispatch(new SaveModuleRequest(this.requestModel)).subscribe(
        (data: any) => {
          this.notifier.success(
            NotificationHeader.success,
            NotificationTextMessage.emailSentMessage
          );
        },
        (error: any) => {
          this.notifier.error(
            NotificationHeader.error,
            NotificationTextMessage.errorMessage
          );
        }
      );
    }
  }

  get getFormControls(): any {
    return this.sendForm.controls;
  }

  onCancel(): void {
    this.isFormSubmitted = false;
    this.setForm();
  }
}
