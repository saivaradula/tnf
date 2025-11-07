import { Component, Input, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  UntypedFormBuilder,
  Validators,
} from '@angular/forms';
import { FeeType } from '@app/core/enums';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-task-basic-info',
  templateUrl: './task-basic-info.component.html',
  styleUrls: ['./task-basic-info.component.scss'],
})
export class TaskBasicInfoComponent implements OnInit {
  taskForm: FormGroup;

  @Input() triggerEditTaskBasicInfoData: Observable<any>;

  timeAndFeeId = Guid.EMPTY as unknown as Guid;
  fixedFeeId = Guid.EMPTY as unknown as Guid;
  nonBillableId = Guid.EMPTY as unknown as Guid;
  feeTypeEnum = FeeType;
  constructor(private formBuilder: UntypedFormBuilder, private store: Store) {}

  ngOnInit(): void {
    this.setForm();
    this.triggerEditTaskBasicInfoData?.subscribe((data) => {
      this.setForm();
      this.editTask(data);
    });
  }

  setForm(): void {
    this.taskForm = this.formBuilder.group({
      name: new FormControl<string | null>('', [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(255),
      ]),
      estimatedTime: new FormControl(''),
      timeAndFeesPrice: new FormControl<string | null>(''),
      fixedPrice: new FormControl<string | null>(''),
      nonBillablePrice: new FormControl<string | null>(''),
      addToAllFutureClients: new FormControl<boolean>(true),
      addToAllExistingClients: new FormControl<boolean>(true),
      addToAllFutureUsers: new FormControl<boolean>(true),
      addToAllExistingUsers: new FormControl<boolean>(true),
      feesType: new FormControl<number | null>(1),
    });
  }

  getTaskFeeData(taskFees): void {
    if (taskFees.length > 0) {
      taskFees.filter((x) => {
        if (x.feeTypeId === FeeType.TimeAndFee) {
          this.taskForm.patchValue({
            timeAndFeesPrice: x.feeAmount,
          });
          this.timeAndFeeId = x.universalId;
          this.setFeeType(x.isDefault, FeeType.TimeAndFee);
        }

        if (x.feeTypeId === FeeType.FixedPrice) {
          this.taskForm.patchValue({
            fixedPrice: x.feeAmount,
          });
          this.fixedFeeId = x.universalId;
          this.setFeeType(x.isDefault, FeeType.FixedPrice);
        }

        if (x.feeTypeId === FeeType.NonBillable) {
          this.taskForm.patchValue({
            nonBillablePrice: x.feeAmount,
          });
          this.nonBillableId = x.universalId;
          this.setFeeType(x.isDefault, FeeType.NonBillable);
        }
      });
    } else {
      this.taskForm.patchValue({
        timeAndFeesPrice: '',
        fixedPrice: '',
        nonBillablePrice: '',
      });
    }
  }

  setFeeType(isDefault: boolean, feeType: any): void {
    if (isDefault) this.taskForm.controls.feesType.setValue(feeType);
  }

  editTask(data): void {
    this.getTaskFeeData(data.taskFees);
    this.taskForm.patchValue({
      name: data.name,
      estimatedTime: data.estimatedTime,
      addToAllFutureClients: data?.addToAllFutureClients ?? false,
      addToAllExistingClients: data?.addToAllExistingClients,
      addToAllFutureUsers: data?.addToAllFutureUsers ?? false,
      addToAllExistingUsers: data?.addToAllExistingUsers,
    });
  }
}
