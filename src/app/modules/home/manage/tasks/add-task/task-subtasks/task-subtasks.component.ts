import { Component, Input } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormGroup,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import {
  CommonNotificationText,
  ConfirmationType,
  Modules,
  NotificationDetails,
  NotificationHeader,
} from '@app/core/enums';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import { TaskState } from '@app/core/store';
import { Select } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-task-subtasks',
  templateUrl: './task-subtasks.component.html',
  styleUrls: ['./task-subtasks.component.scss'],
})
export class TaskSubtasksComponent {
  formDetails: UntypedFormGroup;
  detailArray: any;
  tableDataSource: MatTableDataSource<AbstractControl>;
  displayColumns: string[] = ['no', 'subTaskName', 'isBillable', 'close'];

  @Input() triggerEditSubTaskData: Observable<any>;

  @Select(TaskState.taskData)
  getTaskData$: Observable<any>;
  commonNotificationText = CommonNotificationText;
  isAllBillableSelected = true;

  constructor(
    private formBuilder: UntypedFormBuilder,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.triggerEditSubTaskData.subscribe((data) => {
      this.setForm(true);
      this.editData(data);
    });

    this.setForm(true);
  }

  onSelectAllBillable(event): void {
    this.detailArray = this.formDetails.get('detailArray') as UntypedFormArray;

    this.detailArray?.getRawValue().forEach((item, i) => {
      this.detailArray.controls[i]['controls'].isBillable.setValue(false);
      item.isBillable = event.checked;
      this.detailArray.controls[i]['controls'].isBillable.setValue(
        event.checked
      );
    });
    this.detailArray.markAsDirty();
  }

  onSelectBillable(): void {
    this.detailArray = this.formDetails.get('detailArray') as UntypedFormArray;
    this.isAllBillableSelected = this.detailArray
      ?.getRawValue()
      .every((item: any) => item.isBillable === true);
  }

  editData(data: any): void {
    this.detailArray = this.formDetails.get('detailArray') as UntypedFormArray;

    for (let i = 0; i < this.detailArray.length; i++) {
      this.detailArray.removeAt(i);
    }
    if (this.detailArray.length === 1) {
      this.detailArray.removeAt(0);
    }

    if (data.length > 0) {
      data.forEach((item, i) => {
        this.detailArray.push(this.buildOrderItemsForm(item));
      });

      this.setDataSource(this.detailArray);
    }

    if (this.detailArray.controls.length) {
      this.isAllBillableSelected = this.detailArray
        ?.getRawValue()
        .every((item: any) => item.isBillable === true);
    }
  }

  buildOrderItemsForm(item: any): FormGroup {
    return this.formBuilder.group({
      id: item.universalId,
      name: item.name,
      isBillable: item.isBillable,
    });
  }

  setForm(addNewRow: boolean): void {
    this.formDetails = new FormGroup({
      detailArray: new UntypedFormArray([]),
    });

    this.detailArray = this.formDetails.get('detailArray') as UntypedFormArray;
    this.setDataSource(this.detailArray);
    if (addNewRow) this.createRow();
  }

  createRow(): void {
    this.detailArray = this.formDetails.get('detailArray') as UntypedFormArray;
    this.detailArray.push(this.createItem());

    this.setDataSource(this.detailArray);
  }

  setDataSource(array: UntypedFormArray): void {
    this.tableDataSource = new MatTableDataSource(array.controls);
  }

  createItem(): FormGroup {
    return this.formBuilder.group({
      id: new FormControl<Guid>(Guid.EMPTY as unknown as Guid),
      name: new FormControl<string | null>(''),
      isBillable: new FormControl<boolean | null>(true),
    });
  }

  addNewRow(): void {
    for (let i = 0; i < 1; i++) {
      this.createRow();
    }
  }

  onDelete(index?: any): void {
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          ids: '',
          type: ConfirmationType.Delete,
          moduleId: Modules.TaskSubtask,
          headerText: NotificationHeader.deleteConfirmation,
          totalNumberOfRecordSelected:
            index === undefined ? this.tableDataSource.data.length : 1,
          detailText: NotificationDetails.deleteSelectedDetailText,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.detailArray = this.formDetails.get(
            'detailArray'
          ) as UntypedFormArray;
          if (index === undefined) {
            while (this.detailArray.length !== 0) {
              this.detailArray.removeAt(0);
            }
          } else {
            this.detailArray.removeAt(+index);
          }
          this.setDataSource(this.detailArray);
        }
      });
  }
}
