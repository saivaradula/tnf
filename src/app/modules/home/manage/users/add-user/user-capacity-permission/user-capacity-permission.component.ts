import { Component, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { UserPermission } from '@app/core/models';
import { GetSettingsData, SettingsState } from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { CookieService } from 'ngx-cookie-service';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-user-capacity-permission',
  templateUrl: './user-capacity-permission.component.html',
  styleUrls: ['./user-capacity-permission.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class UserCapacityPermissionComponent implements OnInit {
  capacityPermissionForm: FormGroup;

  userId = Guid.EMPTY as unknown as Guid;
  isDirty = false;
  isAddMode = true;

  error = '';
  permissionList: UserPermission[];

  @Input() triggerEditCapacityPermissionData: Observable<any>;

  subscriptionRouting: Subscription;
  defaultCapacityList: any = [];
  isAdministrativeFieldVisible =
    this.cookieService.get('isAdministrativeFieldVisible') === 'true';

  constructor(private store: Store, public cookieService: CookieService) {}

  ngOnInit(): void {
    this.setForm();

    this.triggerEditCapacityPermissionData.subscribe((data) => {
      if (data) {
        this.userId = data.universalId;
        this.editUser(data);
        this.isAddMode = false;
      }
    });
  }

  bindDefaultCapacityValue(): void {
    for (let i = 0.5; i <= 60; i += 0.5) {
      this.defaultCapacityList.push(i);
    }
  }

  getSettingsData(): void {
    this.store.dispatch(new GetSettingsData()).subscribe((x) => {
      let data = this.store.selectSnapshot(SettingsState.getSettingData);
      if (this.isAddMode) {
        this.capacityPermissionForm.controls.capacity.setValue(
          data?.defaultCapacity
        );
      }
    });
  }

  editUser(data): void {
    this.capacityPermissionForm.patchValue({
      capacity: data.capacity,
      billableRate: data.billableRate,
      costRate: data.costRate,
      isProjectForAllClient: data.canCreateProjectForAllClient,
      isBillableRates: data.canViewBillableRates,
      addToAllFutureClients: data?.addToAllFutureClients ?? false,
      addToAllExistingClients: data?.addToAllExistingClients,
      addToAllFutureTasks: data?.addToAllFutureTasks ?? false,
      addToAllExistingTasks: data?.addToAllExistingTasks,
    });
  }

  setForm(): void {
    this.capacityPermissionForm = new FormGroup({
      capacity: new FormControl(0.5),
      billableRate: new FormControl('0.00'),
      costRate: new FormControl('0.00'),
      isProjectForAllClient: new FormControl(false),
      isBillableRates: new FormControl(false),
      addToAllFutureClients: new FormControl<boolean>(true),
      addToAllExistingClients: new FormControl<boolean>(true),
      addToAllFutureTasks: new FormControl<boolean>(true),
      addToAllExistingTasks: new FormControl<boolean>(true),
    });
    this.bindDefaultCapacityValue();
    this.getSettingsData();
  }
}
