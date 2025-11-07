import { Location } from '@angular/common';
import {
  Component,
  EventEmitter,
  Injector,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ConfirmationType,
  ModuleName,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  RoutingPath,
} from '@app/core/enums';
import { GlobalComponent } from '@app/core/models';
import { NotificationService, SettingService } from '@app/core/services';
import { ConfirmationBoxComponent } from '@app/core/shared/components';
import {
  GetSettingsData,
  SettingsState,
  UpdateSettingsConfig,
} from '@app/core/store';
import { CapiumpayDialogComponent } from '@app/modules/home/common/capiumpay-dialog/capiumpay-dialog.component';
import { Store } from '@ngxs/store';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-config-settings',
  templateUrl: './config-settings.component.html',
  styleUrls: ['./config-settings.component.scss'],
})
export class ConfigSettingsComponent implements OnInit {
  configForm: FormGroup;
  showForm = true;
  showGmailAccounts = false;
  showOutlookAccounts = false;
  showStripeAccounts = false;
  showCapiumPayAccounts = false;
  isExpandAll = false;

  @Input()
  triggerSettingData: Observable<any>;

  @Input()
  triggerOnSaveAndNextEmailConfig: Observable<any>;

  @Input()
  triggerLoadBusinessData: Observable<any>;

  @Output()
  readonly triggerSaveAndNext = new EventEmitter<any>();

  @ViewChild(MatAccordion) accordion: MatAccordion;

  userId = this.globalComponent.getLoggedInUserId();
  emailMsg: any;

  userGMailList: any;
  userOutlookList: any;
  stripeList: any;
  capiumPayList: any;

  displayGmailColumns: string[] = ['EmailId', 'Date', 'Default', 'Action'];

  displayOutlookColumns: string[] = ['EmailId', 'Date', 'Default', 'Action'];

  displayStripColumns: string[] = ['EmailId', 'Date', 'Default', 'Action'];
  notifier: NotificationService;
  router: Router;
  store: Store;
  dialog: MatDialog;
  location: Location;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private globalComponent: GlobalComponent,
    private route: ActivatedRoute,
    private settingService: SettingService,
    private injector: Injector
  ) {
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.router = this.injector.get<Router>(Router);
    this.store = this.injector.get<Store>(Store);
    this.dialog = this.injector.get<MatDialog>(MatDialog);
    this.location = this.injector.get<Location>(Location);

    this.route.queryParams.subscribe((params) => {
      this.emailMsg = { flag: params['flag'], message: params['message'] };
    });
    this.userGMailList = [];
    this.userOutlookList = [];
    this.stripeList = [];
    this.capiumPayList = [];
  }

  ngOnInit(): void {
    this.setForm();
    this.getSettingData();

    if (this.emailMsg.flag === '1' || this.emailMsg.flag === '2') {
      setTimeout(() => {
        if (this.emailMsg.flag === '1') {
          this.notifier.success('success', this.emailMsg.message);
        }
        if (this.emailMsg.flag === '2') {
          this.notifier.success('error', this.emailMsg.message);
        }
      }, 1000);
      this.location.replaceState('/settings/integration');
    }

    for (let index = 1; index <= 4; index++) {
      this.getAllMail(index);
    }
  }

  getSettingData(): void {
    this.store.dispatch(new GetSettingsData()).subscribe((x) => {
      let data = this.store.selectSnapshot(SettingsState.getSettingData);
      this.editConfigSettings(data);
      setTimeout(() => {
        this.accordion.openAll();
        this.isExpandAll = false;
      }, 500);
      for (let index = 1; index <= 4; index++) {
        this.getAllMail(index);
      }
    });
  }

  onSave(isExits: boolean): void {
    this.store
      .dispatch(
        new UpdateSettingsConfig(
          this.configForm.controls.isEmailSendFromCapium.value
        )
      )
      .pipe(
        tap(() => {
          if (isExits) {
            this.router.navigate([RoutingPath.Dashboard]);
          }
        })
      )
      .subscribe((res: any) => {
        if (res) {
          this.notifier.success(
            NotificationHeader.success,
            NotificationTextMessage.successMessage
          );
        } else {
          this.notifier.error(
            NotificationHeader.error,
            NotificationTextMessage.errorMessage
          );
        }
      });
  }

  setForm(): void {
    this.configForm = this.formBuilder.group({
      isEmailSendFromCapium: new FormControl(true),
    });
  }

  editConfigSettings(data: any): void {
    this.configForm = this.formBuilder.group({
      isEmailSendFromCapium: data.isEmailSendFromCapium,
    });

    this.showForm = data.isEmailSendFromCapium;
  }

  onChange(showSection): void {
    this.showForm = showSection;
  }

  onCancel(): void {
    this.getSettingData();
    this.ngOnInit();
  }

  showGmailAccount() {
    this.getMailList('1', false);
    this.showGmailAccounts = !this.showGmailAccounts;
  }

  showOutlookAccount() {
    this.getMailList('2', false);
    this.showOutlookAccounts = !this.showOutlookAccounts;
  }

  showStripeAccount() {
    this.getStrpeList(false);
    this.showStripeAccounts = !this.showStripeAccounts;
  }

  showCapiumPayAccount() {
    this.getCapiumPayList(false);
    this.showCapiumPayAccounts = !this.showCapiumPayAccounts;
  }

  redirectToAccount(providerId): void {
    this.dialog.open(ConfirmationBoxComponent, {
      data: {
        id: [providerId],
        type: ConfirmationType.Mail,
        moduleName: ModuleName.MailIntegration,
        headerText:
          providerId === 1
            ? NotificationHeader.navigateMeToGmail
            : NotificationHeader.navigateMeToOutlook,
        detailText:
          providerId === 1
            ? NotificationDetails.navigateMeToGmailText
            : NotificationDetails.navigateMeToOutlookText,
      },
    });
  }

  reauthenticateAccount(providerId: any): void {
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          id: [providerId],
          type: ConfirmationType.Mail,
          moduleName: ModuleName.MailIntegration,
          headerText: NotificationHeader.reauthenticateYourAccount,
          detailText: NotificationDetails.reauthenticateYourAccountText,
        },
      })
      .afterClosed()
      .subscribe((result) => {});
  }

  removeAccount(id, providerId): void {
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          id: id,
          type: ConfirmationType.Mail,
          moduleName: ModuleName.MailDelete,
          headerText: NotificationHeader.deleteYourAccount,
          detailText: NotificationDetails.deleteYourAccountText,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.notifier.success(
            'success',
            NotificationTextMessage.mailDeleteSucessfully
          );
          this.getMailList(providerId, true);
        }
      });
  }

  integrateGmail(type): void {
    let baseUrl = window.location.origin.toString();
    let provider = type === '1' ? 'google' : 'office';
    let payload = {
      ProviderId: '1',
      configurationJson: '',
      emailAddress: '',
      returnUrl: baseUrl + '/settings/integration',
      ClientId: '1',
      UserId: '1',
      ProviderType: provider,
    };

    this.settingService
      .prepareGoogleOrOfficeInt(payload)
      .subscribe((res: any) => {
        window.open(res, '_self');
      });
  }

  integrateStripe(): void {
    this.dialog.open(ConfirmationBoxComponent, {
      data: {
        id: [3],
        type: ConfirmationType.Mail,
        moduleName: ModuleName.StripeIntegration,
        headerText: NotificationHeader.navigateMeToStripe,
        detailText: NotificationDetails.navigateMeToStripeText,
        redirectUrl: '/settings/integration',
      },
    });
  }

  getMailList(providerId: any, isDeleteAction: any): void {
    if (
      !isDeleteAction &&
      ((this.userGMailList.length === 0 &&
        !this.showGmailAccounts &&
        providerId == '1') ||
        (this.userOutlookList.length === 0 &&
          !this.showOutlookAccounts &&
          providerId == '2'))
    ) {
      this.integrateGmail(providerId);
    } else {
      this.settingService.getUserMailList(providerId).subscribe((res: any) => {
        if (providerId === '1') {
          this.userGMailList = [];
          this.userGMailList = [...res];
        }
        if (providerId === '2') {
          this.userOutlookList = [];
          this.userOutlookList = [...res];
        }
      });
    }
  }

  getAllMail(providerId): void {
    this.settingService.getUserMailList(providerId).subscribe((res: any) => {
      if (providerId === 1) {
        this.userGMailList = res;
      }
      if (providerId === 2) {
        this.userOutlookList = res;
      }
      if (providerId === 3) {
        this.stripeList = res;
      } else {
        this.capiumPayList = res;
      }
    });
  }

  getStrpeList(isDeleteAction: any): void {
    if (
      !isDeleteAction &&
      this.stripeList.length === 0 &&
      !this.showStripeAccounts
    ) {
      this.integrateStripe();
    } else {
      this.getAllMail(3);
    }
  }

  getCapiumPayList(isDeleteAction: any): void {
    if (
      !isDeleteAction &&
      this.capiumPayList.length === 0 &&
      !this.showCapiumPayAccounts
    ) {
      this.capiumPayIntegration();
    } else {
      this.getAllMail(4);
    }
  }

  onItemChange(payload, providerId): void {
    this.settingService.defaultMail(payload).subscribe((res: any) => {
      this.getMailList(providerId, false);
    });
  }

  removeStripeAccount() {
    this.dialog
      .open(ConfirmationBoxComponent, {
        data: {
          id: 3,
          type: ConfirmationType.Mail,
          moduleName: ModuleName.StripeDelete,
          headerText: NotificationHeader.deleteYourAccount,
          detailText: NotificationDetails.deleteYourAccountText,
        },
      })
      .afterClosed()
      .subscribe((result) => {
        if (result) {
          this.notifier.success(
            'Success',
            NotificationTextMessage.stripeAccountDeleteSucessfully
          );
          this.getAllMail(3);
        } else {
          this.notifier.error('Error', NotificationTextMessage.errorMessage);
        }
      });
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }

  capiumPayIntegration() {
    const dialogRef = this.dialog.open(CapiumpayDialogComponent);

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.integrationCapiumPay();
      }
    });
  }

  integrationCapiumPay(): void {
    let redirectUrl = window.location.origin.toString() + '/settings';
    let provider = 'capiumPay';
    let configType = '';
    let payload = {
      ProviderId: '1',
      configurationJson: configType,
      emailAddress: '',
      retunUrl: redirectUrl,

      ProviderType: provider,
    };

    this.settingService.integrateCapiumPay(payload).subscribe((res: any) => {
      if (res) {
        window.open(res, '_blank');
      }
    });
  }
}
