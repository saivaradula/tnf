import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToggleMenu, CommonService } from '@app/core/services';
import { SettingsState } from '@app/core/store';
import { Select } from '@ngxs/store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-invoices-type',
  templateUrl: './invoices-type.component.html',
  styleUrls: ['./invoices-type.component.scss'],
})
export class InvoicesTypeComponent implements OnInit {
  showMenu = true;
  @Select(SettingsState.getSubMenus)
  subMenus$: Observable<any>;

  constructor(
    private router: Router,
    private toggleMenu: ToggleMenu,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.commonService.sendThemeMessage('theme');
    this.toggleMenu.showIcon.next(true);
  }

  menuToggle() {
    this.showMenu = !this.showMenu;
  }
}
