import { Component, OnInit } from '@angular/core';
import { Modules } from '@app/core/enums';
import { CommonService, ToggleMenu } from '@app/core/services';
import { SettingsState } from '@app/core/store';
import { Select } from '@ngxs/store';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-manage',
  templateUrl: './manage.component.html',
  styleUrls: ['./manage.component.scss'],
})
export class ManageComponent implements OnInit {
  showMenu = true;
  showAddPage = false;
  modules = Modules;

  @Select(SettingsState.getSubMenus)
  subMenus$: Observable<any>;

  constructor(
    private toggleMenu: ToggleMenu,
    private spinner: NgxSpinnerService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.spinner.show();
    this.commonService.sendThemeMessage('theme');
    this.toggleMenu.showIcon.next(true);
  }

  menuToggle() {
    this.showMenu = !this.showMenu;
  }

  onAddClick() {
    this.showAddPage = false;
    this.showAddPage = !this.showAddPage;
  }

  changeOfRoutes(): void {
    this.commonService.changeOfRoutes();
  }
}
