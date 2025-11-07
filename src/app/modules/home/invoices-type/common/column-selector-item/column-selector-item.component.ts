import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {
  ConfirmationType,
  ModuleName,
  NotificationHeader,
} from '@app/core/enums';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import { SaveDynamicColumnsData, SettingsState } from '@app/core/store';
import { Store } from '@ngxs/store';

@Component({
  selector: 'app-column-selector-item',
  templateUrl: './column-selector-item.component.html',
  styleUrls: ['./column-selector-item.component.scss'],
})
export class ColumnSelectorItemComponent implements OnInit {
  masterSelected: boolean;
  dynamicColumnsList: any = [];
  checkedList: any;

  constructor(
    public dialogRef: MatDialogRef<ColumnSelectorItemComponent>,
    public store: Store,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.getHeaderDetails();
  }

  getHeaderDetails(): void {
    this.dynamicColumnsList = this.store.selectSnapshot(
      SettingsState.getBusinessFeesSetting
    );
  }

  radioChange(data: any, index: number): void {
    let value = '';
    let newArray: any[] = [];

    newArray = this.dynamicColumnsList;
    this.dynamicColumnsList.forEach((element, i) => {
      if (index === i) {
        newArray[i].optionId = data;
        newArray[i].settingValue = data === 2 ? element.settingValue : '';
      }
    });
    this.dynamicColumnsList = newArray;
  }

  onKeyUp(index: number): void {
    this.dynamicColumnsList.forEach((element, i) => {
      if (i === index) {
        element.optionId = 2;
      }
    });
  }

  onSave(): void {
    this.store.dispatch(new SaveDynamicColumnsData(this.dynamicColumnsList));
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          value: this.dynamicColumnsList,
          type: ConfirmationType.RenameColumn,
          moduleName: ModuleName.RenameColumn,
          headerText: NotificationHeader.editColumnConfirmation,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        this.dialogRef.close(result);
      });
  }
}
