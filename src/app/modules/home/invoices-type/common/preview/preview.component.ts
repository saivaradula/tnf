import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import {
  ModuleName,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import { NotificationService } from '@app/core/services';
import {
  EstimatesState,
  GetEstimateReceiptDetails,
  GetInvoiceReceiptDetails,
  InvoiceState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-preview',
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class PreviewComponent implements OnInit {
  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  universalId = this.defaultUniversalId;
  moduleName: string;
  module: string;
  templateBody: any = '';

  @Input() getModuleName: string;
  @Input() moduleId: number;
  @Output()
  readonly triggerCloseClick = new EventEmitter<any>();

  @Output()
  readonly triggerSendClick = new EventEmitter<any>();

  constructor(
    private store: Store,
    private notifier: NotificationService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.moduleName = this.getModuleName;
    switch (this.moduleId) {
      case Modules.Estimate:
        this.module = ModuleName.Estimate;
        break;

      case Modules.Invoice:
        this.module = ModuleName.Invoice;
        break;

      case Modules.RecurringInvoice:
        this.module = ModuleName.RecurringInvoices;
        break;

      default:
        break;
    }

    this.getTemplate();
  }

  onCancel(): void {
    this.getTemplate();
  }

  onSend(): void {
    this.triggerSendClick.emit(this.universalId);
  }

  getTemplate(): void {
    if (this.moduleId === Modules.Estimate) {
      this.spinner.show();
      this.universalId =
        this.store.selectSnapshot(EstimatesState.getEstimateId) ??
        this.defaultUniversalId;

      this.store
        .dispatch(new GetEstimateReceiptDetails(this.universalId))
        .pipe(
          tap(
            (res) => {
              this.spinner.hide();

              if (res.estimates.previewData.isSuccess) {
                let templateBody = this.store.selectSnapshot(
                  EstimatesState.getEstimateReceiptDetails
                );
                this.templateBody = templateBody.data;
              } else {
                this.notifier.error(
                  NotificationHeader.error,
                  NotificationTextMessage.errorMessage
                );
              }
            },
            (error: any) => {
              this.spinner.hide();
            }
          )
        )
        .subscribe();
    }

    if (this.moduleId === Modules.Invoice) {
      this.spinner.show();
      this.universalId =
        this.store.selectSnapshot(InvoiceState.getInvoiceId) ??
        this.defaultUniversalId;

      this.store
        .dispatch(new GetInvoiceReceiptDetails(this.universalId))
        .pipe(
          tap(
            (res) => {
              this.spinner.hide();
              if (res.invoice.previewData.isSuccess) {
                let templateBody = this.store.selectSnapshot(
                  InvoiceState.getInvoiceReceiptDetails
                );
                this.templateBody = templateBody.data;
              } else {
                this.notifier.error(
                  NotificationHeader.error,
                  NotificationTextMessage.errorMessage
                );
              }
            },
            (error: any) => {
              this.spinner.hide();
            }
          )
        )
        .subscribe();
    }
  }

  onCloseClick() {
    this.triggerCloseClick.emit();
  }
}
