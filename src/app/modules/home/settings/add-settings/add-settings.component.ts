import { Component } from '@angular/core';
import { Modules } from '@app/core/enums';
import { GlobalComponent, MenuItem } from '@app/core/models';
import { SettingsState } from '@app/core/store';
import { Select } from '@ngxs/store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-add-settings',
  templateUrl: './add-settings.component.html',
  styleUrls: ['./add-settings.component.scss'],
})
export class AddSettingsComponent {
  userId = this.globalComponent.getLoggedInUserId();
  subMenuList: MenuItem[] = [];
  showMenu = true;
  modules = Modules;

  @Select(SettingsState.getSubMenus)
  subMenus$: Observable<any>;

  constructor(private globalComponent: GlobalComponent) {}

  menuToggle(): void {
    this.showMenu = !this.showMenu;
  }
}
