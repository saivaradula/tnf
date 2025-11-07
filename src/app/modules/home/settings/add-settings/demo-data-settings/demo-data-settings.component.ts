import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import {
  ConfirmationType,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
} from '@app/core/enums';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import { GetSettingsData, SettingsState } from '@app/core/store';
import { Store } from '@ngxs/store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-demo-data-settings',
  templateUrl: './demo-data-settings.component.html',
  styleUrls: ['./demo-data-settings.component.scss'],
})
export class DemoDataSettingsComponent implements OnInit {
  isAddDemoData = true;
  isExpandAll = false;
  moduleId = Modules.DemoData;
  moduleName = ModuleName.Settings;

  @Input()
  triggerLoadBusinessData: Observable<any>;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  constructor(public dialog: MatDialog, public store: Store) {}

  ngOnInit(): void {
    this.store.dispatch(new GetSettingsData()).subscribe((x) => {
      let data = this.store.selectSnapshot(SettingsState.getSettingData);
      setTimeout(() => {
        this.accordion.openAll();
        this.isExpandAll = false;
      }, 500);
      if (data !== null || data !== undefined) {
        this.isAddDemoData = !data.isDemoDataAdded;
      }
    });
  }

  onAddRemoveClick(): void {
    const headerText = this.isAddDemoData
      ? NotificationHeader.addDemoData
      : NotificationHeader.removeDemoData;
    const detailText = this.isAddDemoData
      ? NotificationDetails.addDemoDataConfirmation
      : NotificationDetails.removeDemoDataConfirmation;
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          type: ConfirmationType.Demo,
          moduleId: this.moduleId,
          moduleName: this.moduleName,
          headerText: headerText,
          detailText: detailText,
          isAddDemoData: this.isAddDemoData,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.isAddDemoData = !this.isAddDemoData;
        }
      });
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }
}
