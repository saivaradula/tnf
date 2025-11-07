import { Component } from '@angular/core';
import { SettingsState } from '@app/core/store';
import { Select } from '@ngxs/store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-time',
  templateUrl: './time.component.html',
  styleUrls: ['./time.component.scss'],
})
export class TimeComponent {
  showMenu = true;
  showAddPage = false;
  @Select(SettingsState.getSubMenus)
  subMenus$: Observable<any>;

  menuToggle() {
    this.showMenu = !this.showMenu;
  }

  onAddClick() {
    this.showAddPage = false;
    this.showAddPage = !this.showAddPage;
  }
}
