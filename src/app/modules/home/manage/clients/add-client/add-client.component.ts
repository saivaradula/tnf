import { BlockScrollStrategy, Overlay } from '@angular/cdk/overlay';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import { ActivatedRoute } from '@angular/router';
import {
  CommonNotificationText,
  ModuleName,
  Modules,
  NotificationTextMessage,
  PermissionType,
  RoutingPath,
} from '@app/core/enums';
import { Client, MainListParameters } from '@app/core/models';
import { CommonService } from '@app/core/services';
import { AddClosePopupComponent } from '@app/core/shared/components';
import {
  ClientState,
  GetClientDataByClientId,
  GetClientTasksDetails,
  GetClientUsersDetails,
  SaveClient,
  SaveClientTask,
  SaveClientUsers,
  SettingsState,
} from '@app/core/store';
import { AddJobsComponent } from '@app/modules/home/jobs/add-jobs/add-jobs.component';
import { Select, Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';
import { ClientBasicInfoComponent } from './client-basic-info/client-basic-info.component';
import { ClientTasksComponent } from './client-tasks/client-tasks.component';
import { ClientUsersComponent } from './client-users/client-users.component';

export function scrollFactory(overlay: Overlay): () => BlockScrollStrategy {
  return () => overlay.scrollStrategies.block();
}

@Component({
  selector: 'app-add-client',
  templateUrl: './add-client.component.html',
  styleUrls: ['./add-client.component.scss'],
})
export class AddClientComponent implements OnInit, OnDestroy {
  moduleName = ModuleName.Clients;
  moduleId = Modules.Clients;

  clientId = Guid.EMPTY as unknown as Guid;
  subscriptionRouting: Subscription;
  clientData: Client;
  monthList: string[] = [];
  monthOfYear = +new Date().getMonth() + 1;
  monthForm: FormGroup;
  triggerEditClientBasicInfoData: Subject<any> = new Subject<any>();
  triggerEditClientTaskData: Subject<any> = new Subject<any>();
  triggerListClientUserData: Subject<any> = new Subject<any>();
  triggerMonthChange: BehaviorSubject<number> = new BehaviorSubject<number>(
    this.monthOfYear
  );
  @ViewChild(ClientBasicInfoComponent, { static: false })
  basicInfoDetails;

  @ViewChild(ClientTasksComponent, { static: false })
  clientTasksDetails;

  @ViewChild(ClientUsersComponent, { static: false })
  clientUsersDetails;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  @Select(ClientState.getClientDataByClientId)
  getClientDataByClientId$: Observable<any>;

  @Select(ClientState.getClientUsersDetails)
  clientUsersData$: Observable<Array<any>>;

  listParameters: MainListParameters = new MainListParameters();
  isHideSideList = false;
  showAssignUsers = false;
  showAssignTasks = false;
  isExpandAll = false;
  istoggleSideList = true;
  isShowSideListAction = false;
  clientDataSubscription: Subscription;
  saveClientSubscription: Subscription;
  cancelClientSubscription: Subscription;
  addClientSubscription: Subscription;
  headerText = '';
  permissionType = PermissionType;

  triggerClientId: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  reloadSideList: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerId: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  @Input()
  isFromInvoice = false;

  @Input()
  triggerEditClientData: Observable<any>;

  @Input()
  triggerSaveClient: Observable<any>;

  @Input()
  triggerCancelClient: Observable<any>;

  displayClientTaskColumns: string[] = [
    // 'no',
    'taskName',
    'timenfee',
    'fixedprice',
    'nonbillable',
    'close',
  ];

  displayedClientUserColumns: string[] = [
    'no',
    'fullName',
    'permissionId',
    'billableRate',
    'costRate',
    'isManager',
    'isRegularUser',
    'close',
  ];

  displayedManageExpenseColumns: string[] = [
    'expenseCode',
    'expenseTypeName',
    // 'clientName',
    'userName',
    'taskName',
    'expenseDate',
    'isBillable',
    'totalPrice',
    'status',
  ];

  selectedIndex = 0;
  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  commonNotificationText = CommonNotificationText;

  @Input()
  triggerAddClient: Observable<any>;
  @Input()
  isFromAssignClient = false;

  @Select(SettingsState.getSelectedMenuPermission)
  isViewPermission$: Observable<any>;

  constructor(
    private store: Store,
    private _Activatedroute: ActivatedRoute,
    public commonService: CommonService,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog,
    public formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.monthForm = this.formBuilder.group({
      monthOfYear: new FormControl(this.monthOfYear),
    });
    this.bindMonthList();

    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        if (!this.isFromAssignClient) {
          if (params.keys.length > 0) {
            this.clientId = Buffer.from(
              params.get('id')!,
              'base64'
            ).toString() as unknown as Guid;
            this.selectedIndex = +params.get('tabId')!;

            this.triggerClientId.next({
              clientId: this.clientId,
              moduleId: this.moduleId,
            });
            this.showAssignUsers = false;
            this.showAssignTasks = false;
            this.editClient();
            this.monthChange();
          } else {
            this.clientId = Guid.EMPTY as unknown as Guid;
            this.headerText = 'Add New Client';
          }
        }
      }
    );

    this.clientDataSubscription = this.triggerEditClientData?.subscribe(
      (res) => {
        this.selectedIndex = 1;
        this.isHideSideList = res.isHideSideList;
        this.clientId = res.clientId ?? this.defaultUniversalId;
        this.editClient();
      }
    );

    this.saveClientSubscription = this.triggerSaveClient?.subscribe(
      (isExits) => {
        this.onSave(isExits);
      }
    );

    this.cancelClientSubscription = this.triggerCancelClient?.subscribe(() => {
      this.onCancel(true);
    });

    this.addClientSubscription = this.triggerAddClient?.subscribe((res) => {
      this.isHideSideList = res.isHideSideList;
      this.clientId = Guid.EMPTY as unknown as Guid;
      this.headerText = 'Add New Client';
    });
  }

  tabClick(tab) {
    this.selectedIndex = tab.index;
  }

  monthChange(): void {
    this.triggerMonthChange.next(this.monthForm.controls.monthOfYear.value);
  }

  bindMonthList(): void {
    this.monthList = Array.from({ length: 12 }, (e, i) => {
      return (
        new Date(0, i + 1, 0).toLocaleDateString('en', {
          month: 'long',
        }) +
        ' ' +
        new Date().getFullYear()
      );
    });
  }

  editClient(): void {
    setTimeout(() => {
      this.getClientUsersDetails();
      this.getClientTasksDetails();

      this.store
        .dispatch(new GetClientDataByClientId(this.clientId))
        .subscribe((res) => {
          this.headerText = `${res.client.clientData.fullName} (${res.client.clientData.clientCode})`;
          this.triggerEditClientBasicInfoData.next(res.client.clientData);
          this.triggerEditClientTaskData.next(res.client.clientData.subTasks);
          this.triggerId.next(this.clientId);
        });
    }, 1000);
  }

  showSideListAction(val: any): void {
    this.isShowSideListAction = val;
    if (!val) this.triggerData();
  }

  toggleSideList(): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }

  setHighlightData(isExit: boolean): void {
    this.commonService.setHighlightData(
      this.clientId,
      isExit,
      Modules.Clients,
      RoutingPath.addClient
    );
  }

  checkContactValidation(): boolean {
    let isValid = true;

    this.basicInfoDetails.contactDetailArray?.getRawValue().forEach((x, i) => {
      if (
        this.basicInfoDetails.contactDetailArray.controls[i].invalid &&
        this.basicInfoDetails.contactDetailArray.controls[i].get('isPrimary')
          .value
      ) {
        this.spinner.hide();
        this.commonService.addValidation(
          this.basicInfoDetails.contactDetailArray.controls[i]
        );
        this.commonService.onFailure(NotificationTextMessage.validationMessage);
        isValid = false;
      }
    });

    return isValid;
  }

  onSave(isExit: boolean): void {
    if (this.basicInfoDetails.isDuplicateClient) {
      this.basicInfoDetails.clientForm.controls['clientCode'].setErrors({
        incorrect: true,
      });
      this.commonService.onFailure(NotificationTextMessage.clientExist);
    } else if (this.basicInfoDetails.clientForm.invalid) {
      this.commonService.addValidation(this.basicInfoDetails.clientForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (
        this.dataSubmit() &&
        this.checkContactValidation() &&
        (this.basicInfoDetails?.clientForm.dirty ||
          this.basicInfoDetails?.contactDetailArray.dirty ||
          this.basicInfoDetails?.addressDetailArray.dirty)
      ) {
        this.onClientSave(isExit);
      } else if (this.clientTasksDetails.isTaskUpdate) {
        this.onClientTask(isExit);
      } else if (this.clientUsersDetails.isUserUpdate) {
        this.onClientUser(isExit);
      }
    }
  }

  onClientSave(isExit): void {
    this.store
      .dispatch(new SaveClient(this.clientData))
      .pipe()
      .subscribe(
        (res) => {
          if (res?.client.isSuccess) {
            this.onSuccesResponse(isExit);
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.commonService.onFailure(err.message);
        }
      );
  }

  onSuccesResponse(isExit): void {
    if (!isExit) {
      this.setHighlightData(isExit);
      this.onCancel(true);

      if (!this.isFromInvoice && !this.isFromAssignClient) {
        this.commonService.onEditRouting(this.moduleId, this.clientId, 1);
      }
      this.selectedIndex = 1;
      this.reloadSideList.next(null);
    } else {
      this.setHighlightData(isExit);
      this.onCancel(false);
      this.commonService.onListRouting(this.moduleId);
    }
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
  }

  onClientUser(isExit) {
    this.spinner.show();
    let clientUsersDataList;
    let actionName;
    let id;

    actionName = SaveClientUsers;
    id = this.clientId;
    this.clientUsersData$.subscribe((x) => {
      clientUsersDataList = x;
    });

    this.store
      .dispatch(new actionName(id, clientUsersDataList))
      .pipe()
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.onSuccesResponse(isExit);
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.spinner.hide();
          this.commonService.onFailure(err.message);
        }
      );
  }

  onClientTask(isExit) {
    this.spinner.show();
    this.store
      .dispatch(
        new SaveClientTask(
          this.clientId,
          this.clientTasksDetails.dataSource.data
        )
      )
      .pipe()
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.onSuccesResponse(isExit);
          } else {
            this.commonService.onFailure(NotificationTextMessage.errorMessage);
          }
        },
        (err) => {
          this.spinner.hide();
          this.commonService.onFailure(err.message);
        }
      );
  }

  dataSubmit(): boolean {
    this.spinner.show();

    try {
      let contactDetails = new Array<any>();
      let addressDetails = new Array<any>();

      this.basicInfoDetails.contactDetailArray?.getRawValue().forEach((x) => {
        if (x.name || x.email || x.phone) {
          contactDetails.push({
            universalId: x.id,
            clientId: this.clientId,
            title: x.title,
            name: x.name,
            email: x.email,
            phone: x.phone ? x.phone.toString() : '',
            isPrimary: x.isPrimary, 
          });
        }
      });

      this.basicInfoDetails.addressDetailArray?.getRawValue().forEach((x) => {
        if (x.address || x.city || x.postalCode) {
          addressDetails.push({
            universalId: x.universalId,
            clientId: this.clientId,
            addressType: x.addressType,
            address: x.address,
            city: x.city,
            county: x.city,
            countryId: x.country,
            postalCode: x.postalCode,
          });
        }
      });
      this.clientData = {
        universalId: this.clientId,
        // fullName: this.basicInfoDetails.isIndividualSelected
        //   ? this.basicInfoDetails.clientForm.controls.fullName.value
        //   : this.basicInfoDetails.clientForm.controls.companyName.value,
        fullName:this.basicInfoDetails.clientForm.controls.companyName.value,
        companyNumber:
          this.basicInfoDetails.clientForm.controls.companyNumber.value,
        clientTypeId: +this.basicInfoDetails.clientTypeId,
        vatnumber: this.basicInfoDetails.clientForm.controls.vatNumber.value,
        prefferedCurrencyId:
          this.basicInfoDetails.clientForm.controls.currency.value,
        paymentDueTermsId:
          this.basicInfoDetails.clientForm.controls.paymentDue.value,
        contacts: contactDetails,
        title: this.basicInfoDetails.clientForm.controls.title.value,
        clientCode: this.basicInfoDetails.clientForm.controls.clientCode.value,
        logo:
          this.basicInfoDetails.clientForm.controls.logo.value === null
            ? this.basicInfoDetails.logoUrl
            : this.basicInfoDetails.clientForm.controls.logo.value,
        addToAllFutureTasks:
          this.basicInfoDetails.clientForm.controls.addToAllFutureTasks.value,
        addToAllExistingTasks:
          this.basicInfoDetails.clientForm.controls.addToAllExistingTasks.value,
        addToAllFutureUsers:
          this.basicInfoDetails.clientForm.controls.addToAllFutureUsers.value,
        addToAllExistingUsers:
          this.basicInfoDetails.clientForm.controls.addToAllExistingUsers.value,
        addresses: addressDetails,
        businessStartDate:
          this.basicInfoDetails.clientForm.controls.businessStartDate.value,
        bookStartDate:
          this.basicInfoDetails.clientForm.controls.bookStartDate.value,
        yearEndMonth:
          this.basicInfoDetails.clientForm.controls.yearEndMonth.value,
        yearEndDate:
          this.basicInfoDetails.clientForm.controls.yearEndDate.value,
        utrNumber: this.basicInfoDetails.clientForm.controls.utrNumber.value,
        vatSchemeId: this.basicInfoDetails.clientForm.controls.vatSchemeId.value
          ? +this.basicInfoDetails.clientForm.controls.vatSchemeId.value
          : null,
        vatRegNumber:
          this.basicInfoDetails.clientForm.controls.vatRegNumber.value,
        vatRegistrationDate:
          this.basicInfoDetails.clientForm.controls.vatRegistrationDate.value,
        vatSubmitTypeId: this.basicInfoDetails.clientForm.controls
          .vatSubmitTypeId.value
          ? +this.basicInfoDetails.clientForm.controls.vatSubmitTypeId.value
          : null,
        accountOfficeRefNumber:
          this.basicInfoDetails.clientForm.controls.accountOfficeRefNumber
            .value,
        payeRefNumber:
          this.basicInfoDetails.clientForm.controls.payeRefNumber.value,
        assignAsDirector:
          this.basicInfoDetails.clientForm.controls.assignAsDirector.value,
        isShowVat: this.basicInfoDetails.clientForm.controls.isShowVat.value,
        nationalInsuranceNo:
          this.basicInfoDetails.clientForm.controls.nationalInsuranceNo.value,
        dateOfBirth:
          this.basicInfoDetails.clientForm.controls.dateOfBirth.value,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  ngOnDestroy(): void {
    this.subscriptionRouting?.unsubscribe();
    this.clientDataSubscription?.unsubscribe();
    this.saveClientSubscription?.unsubscribe();
    this.cancelClientSubscription?.unsubscribe();
    this.addClientSubscription?.unsubscribe();
  }

  onCancel(isCancelClick: boolean): void {
    this.clientId =
      this.store.selectSnapshot(ClientState.getClientId) ??
      this.defaultUniversalId;
      this.basicInfoDetails.isFromMyadmin = 0;
    if (isCancelClick && this.clientId !== (Guid.EMPTY as unknown as Guid)) {
      this.editClient();
    } else {
      this.clientId = Guid.EMPTY as unknown as Guid;
      this.ngOnInit();
      this.basicInfoDetails.ngOnInit();
    }
  }

  toggleAssignUser(): void {
    this.showAssignUsers = !this.showAssignUsers;
    this.spinner.show();
    this.getClientUsersDetails();
    this.triggerData();
  }

  toggleAssignTask(): void {
    this.showAssignTasks = !this.showAssignTasks;
    this.spinner.show();
    this.getClientTasksDetails();
    this.triggerData();
  }

  getParamter(): any {
    const queryParams = {
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      showAssignUsers: !this.showAssignUsers,
      showAssignTasks: !this.showAssignTasks,
    };

    return queryParams;
  }

  getClientUsersDetails(): void {
    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.listParameters.filter,
      clientId: this.clientId,
      isUserClient: !this.showAssignUsers,
    };
    this.store
      .dispatch(new GetClientUsersDetails(queryParams))
      .subscribe(() => {
        this.clientUsersDetails.checkAssignedAllType();
      });
  }

  getClientTasksDetails(): void {
    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.listParameters.filter,
      clientId: this.clientId,
      isClientTask: !this.showAssignTasks,
    };
    this.store
      .dispatch(new GetClientTasksDetails(queryParams))
      .subscribe(() => {
        setTimeout(() => {
          this.clientTasksDetails.checkAssignedAllFee();
        }, 1500);
      });
  }

  triggerData(): void {
    setTimeout(() => {
      if (this.clientId !== (Guid.EMPTY as unknown as Guid)) {
        this.getClientDataByClientId$.subscribe((x) => {
          this.triggerEditClientBasicInfoData.next(x);
          this.triggerEditClientTaskData.next(x);
        });
      }
    }, 500);
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }

  addJobClick() {
    const dialogRef = this.dialog.open(AddJobsComponent, {
      data: {
        moduleId: this.moduleId,
        clientId: this.clientId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      this.triggerClientId.next({
        clientId: this.clientId,
        moduleId: this.moduleId,
      });
    });
  }
}
