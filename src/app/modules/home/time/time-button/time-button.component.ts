import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Modules } from '@app/core/enums';
import { GlobalComponent } from '@app/core/models';

@Component({
  selector: 'app-time-button',
  templateUrl: './time-button.component.html',
  styleUrls: ['./time-button.component.scss'],
})
export class TimeButtonComponent {
  modules = Modules;
  isAdmin = this.globalComponent.isAdmin();
  @Input()
  getModuleId?: number;

  @Output()
  readonly triggerReminderClick = new EventEmitter<any>();

  @Output()
  readonly triggerSubmitClick = new EventEmitter<any>();

  @Output()
  readonly triggerApproveClick = new EventEmitter<any>();

  @Output()
  readonly triggerRejectClick = new EventEmitter<any>();

  @Output()
  readonly triggerSendNoteClick = new EventEmitter<any>();

  @Output()
  readonly triggerWithdrawClick = new EventEmitter<any>();

  constructor(private globalComponent: GlobalComponent) {}

  reminder(): void {
    this.triggerReminderClick.emit();
  }

  submit(): void {
    this.triggerSubmitClick.emit();
  }

  approve(): void {
    this.triggerApproveClick.emit();
  }

  reject(): void {
    this.triggerRejectClick.emit();
  }

  sendNote(): void {
    this.triggerSendNoteClick.emit();
  }

  withdraw(): void {
    this.triggerWithdrawClick.emit();
  }
}
