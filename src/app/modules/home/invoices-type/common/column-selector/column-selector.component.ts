import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ColumnSettingType } from '@app/core/enums';
import { DynamicColumnModel } from '@app/core/models';
import { SaveDynamicColumnsData, SettingsState } from '@app/core/store';
import { Store } from '@ngxs/store';
import { Observable } from 'rxjs';
import { ColumnSelectorItemComponent } from '../column-selector-item/column-selector-item.component';

@Component({
  selector: 'app-column-selector',
  templateUrl: './column-selector.component.html',
  styleUrls: ['./column-selector.component.scss'],
})
export class ColumnSelectorComponent implements OnInit {
  showColumn = false;
  isAllColumnSelected: boolean;
  dynamicColumnList: DynamicColumnModel[] = [];
  checkedList: any;
  checkboxList: any = [];
  settingType = ColumnSettingType;

  @Input()
  triggerDynamicColumnData: Observable<any>;
  @ViewChild('tooltip') tooltip: ElementRef;
  @Output()
  readonly getAllItemList = new EventEmitter<any>();

  @Input()
  selectedItems: any;

  @Input()
  allCheckboxSelected: any;

  @Input()
  isShowColumn: any;

  constructor(public dialog: MatDialog, private store: Store) {}

  ngOnInit(): void {
    if (this.selectedItems.length === 0) {
      this.dynamicColumnList = this.store.selectSnapshot(
        SettingsState.getBusinessFeesSetting
      );
      this.isAllColumnSelected = this.dynamicColumnList.every(
        (x) => x.isSelected === true
      );
    } else {
      this.showColumn = this.isShowColumn;
      this.isAllColumnSelected = this.allCheckboxSelected;
      this.dynamicColumnList = this.selectedItems;
    }

    this.triggerDynamicColumnData?.subscribe((data: any) => {
      if (data && data.length > 0) {
        this.showColumn = false;
        this.dynamicColumnList = data;

        this.isAllColumnSelected = this.dynamicColumnList.every(
          (x) => x.isSelected === true
        );
      }
    });
  }

  @HostListener('document:click', ['$event'])
  clickout(event) {
    if (this.tooltip) {
      if (!this.tooltip.nativeElement.contains(event.target)) {
        this.showColumn = false;
      }
    }
  }

  toggleList(): void {
    this.showColumn = !this.showColumn;
  }

  onEditClick(): void {
    this.store.dispatch(new SaveDynamicColumnsData(this.dynamicColumnList));
    this.dialog
      .open(ColumnSelectorItemComponent)
      .afterClosed()
      .subscribe((result) => {});
  }

  checkUncheckAll(): void {
    for (const element of this.dynamicColumnList) {
      if (
        element.settingTypeId !== ColumnSettingType.Description &&
        element.settingTypeId !== ColumnSettingType.Price &&
        element.settingTypeId !== ColumnSettingType.Amount
      ) {
        element.isSelected = this.isAllColumnSelected;
      }
    }

    const dynamicColumnData = {
      isAllColumnSelected: true,
      columnData: null,
      dynamicColumnList: this.dynamicColumnList,
    };
    this.getAllItemList.emit(dynamicColumnData);
  }

  isCheckboxSelected(data: any): void {
    this.isAllColumnSelected = this.dynamicColumnList.every(
      (x) => x.isSelected === true
    );

    const dynamicColumnData = {
      isAllColumnSelected: null,
      columnData: data,
      dynamicColumnList: this.dynamicColumnList,
    };
    this.getAllItemList.emit(dynamicColumnData);
  }
}
