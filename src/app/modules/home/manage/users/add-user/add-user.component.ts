import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatAccordion } from '@angular/material/expansion';
import { ActivatedRoute } from '@angular/router';
import {
  CommonNotificationText,
  ModuleName,
  Modules,
  NotificationTextMessage,
  RoutingPath,
} from '@app/core/enums';
import { MainListParameters, UserModel } from '@app/core/models';
import { CommonService, UserService } from '@app/core/services';
import { AddClosePopupComponent } from '@app/core/shared/components';
import {
  GetUserClientsDetails,
  GetUserDataByUserId,
  GetUserTasksDetails,
  SaveUser,
  SaveUserClients,
  SaveUserTask,
  SettingsState,
  UserState,
} from '@app/core/store';
import { AddJobsComponent } from '@app/modules/home/jobs/add-jobs/add-jobs.component';
import { Select, Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { UserInviteComponent } from '../user-invite/user-invite.component';
import { UserBasicInfoComponent } from './user-basic-info/user-basic-info.component';
import { UserCapacityPermissionComponent } from './user-capacity-permission/user-capacity-permission.component';
import { UserClientsComponent } from './user-clients/user-clients.component';
import { UserTasksComponent } from './user-tasks/user-tasks.component';
@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
})
export class AddUserComponent implements OnInit, OnDestroy {
  moduleName = ModuleName.Users;
  moduleId = Modules.Users;
  userId = Guid.EMPTY as unknown as Guid;

  subscriptionRouting: Subscription;
  headerText = '';

  triggerEditBasicInfoData: BehaviorSubject<any> = new BehaviorSubject<any>(
    null
  );
  triggerEditCapacityPermissionData: BehaviorSubject<any> =
    new BehaviorSubject<any>(null);

  triggerEditExpenseData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerUserId: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerId: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  displayedUserTaskColumns: string[] = [
    'no',
    'taskName',
    'isAssigned',
    'close',
  ];

  displayedUserClientColumns: string[] = [
    'no',
    'fullName',
    'isManager',
    'isRegularUser',
    'close',
  ];

  displayedManageExpenseColumns: string[] = [
    'expenseCode',
    'expenseTypeName',
    'clientName',
    'taskName',
    'expenseDate',
    'isBillable',
    'totalPrice',
    'status',
  ];

  userData: UserModel;
  isExpandAll = false;
  istoggleSideList = true;
  isShowSideListAction = false;
  isHideSideList = false;
  showAssignClients = false;
  showAssignTasks = false;
  @Select(UserState.userData)
  getUserData$: Observable<any>;

  @Select(UserState.getUserTasksDetails)
  userTasksData$: Observable<Array<any>>;

  @Select(UserState.getUserClientsDetails)
  userClientsData$: Observable<Array<any>>;

  @Select(SettingsState.getSelectedMenuPermission)
  isViewPermission$: Observable<any>;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  @Output()
  readonly reloadSideList = new EventEmitter<any>();

  @ViewChild(UserBasicInfoComponent, { static: false })
  basicInfoDetails;

  @ViewChild(UserCapacityPermissionComponent, { static: false })
  capacityPermissionDetails;

  @ViewChild(UserClientsComponent, { static: false })
  userClientsDetails;

  @ViewChild(UserTasksComponent, { static: false })
  userTasksDetails;
  monthForm: FormGroup;
  monthList: string[] = [];
  monthOfYear = +new Date().getMonth() + 1;
  triggerMonthChange: BehaviorSubject<number> = new BehaviorSubject<number>(
    this.monthOfYear
  );
  selectedIndex = 0;
  isManager: boolean = false;
  assignedType: number = 0;
  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  addUserSubscription: Subscription;
  saveUserSubscription: Subscription;
  cancelUserSubscription: Subscription;

  listParameters: MainListParameters = new MainListParameters();
  commonNotificationText = CommonNotificationText;

  @Input()
  isFromTaskClient = false;

  @Input()
  triggerAddUser: Observable<any>;

  @Input()
  triggerSaveUser: Observable<any>;

  @Input()
  triggerCancelUser: Observable<any>;

  constructor(
    private _Activatedroute: ActivatedRoute,
    private store: Store,
    private spinner: NgxSpinnerService,
    public commonService: CommonService,
    public userService: UserService,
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
        if (!this.isFromTaskClient) {
          localStorage.removeItem('UserData');
          setTimeout(() => {
            this.accordion.openAll();
            this.isExpandAll = false;
          }, 500);

          if (params.keys.length > 0) {
            this.userId = Buffer.from(
              params.get('id')!,
              'base64'
            ).toString() as unknown as Guid;
            this.selectedIndex = +params.get('tabId')!;
            this.triggerUserId.next({
              userId: this.userId,
              moduleId: this.moduleId,
            });
            this.showAssignClients = false;
            this.showAssignTasks = false;
            this.editUser();
            this.monthChange();
          } else {
            this.userId = Guid.EMPTY as unknown as Guid;
            this.userData = new UserModel();
            this.headerText = 'Add New User';
          }
        }
      }
    );

    this.addUserSubscription = this.triggerAddUser?.subscribe((res) => {
      this.isHideSideList = res.isHideSideList;
      this.userId = Guid.EMPTY as unknown as Guid;
      this.userData = new UserModel();
      this.headerText = 'Add New User';
    });

    this.saveUserSubscription = this.triggerSaveUser?.subscribe((isExits) => {
      this.onSave(isExits);
    });

    this.cancelUserSubscription = this.triggerCancelUser?.subscribe(() => {
      this.onCancel(true);
    });
  }

  tabClick(tab) {
    this.selectedIndex = tab.index;
    window.dispatchEvent(new Event('resize'));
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

  monthChange(): void {
    this.triggerMonthChange.next(this.monthForm.controls.monthOfYear.value);
  }

  editUser(): void {
    this.getUserTasksDetails();
    this.getUserClientsDetails();

    this.store
      .dispatch(new GetUserDataByUserId(this.userId))
      .subscribe((res) => {
        this.userData = res.user.userData;
        this.headerText = `${this.userData.firstName} (${this.userData.userCode})`;
        this.triggerEditCapacityPermissionData.next(res.user.userData);
        this.triggerEditExpenseData.next(null);
        this.triggerEditBasicInfoData.next(res.user.userData);
        this.triggerId.next(this.userId);
      });
  }

  onCancel(isCancelClick: boolean): void {
    if (isCancelClick && this.userId !== (Guid.EMPTY as unknown as Guid)) {
      this.editUser();
    } else {
      this.userId = Guid.EMPTY as unknown as Guid;
      this.basicInfoDetails.ngOnInit();
      this.capacityPermissionDetails.ngOnInit();
    }
  }

  dataSubmit(isInvitedUser?: boolean): boolean {
    this.spinner.show();
    try {
      let contactDetails = new Array<any>();
      let addressDetails = new Array<any>();
      this.basicInfoDetails.contactDetailArray?.getRawValue().forEach((x) => {
        if (x.name || x.email || x.phone) {
          contactDetails.push({
            universalId: x.id,
            userId: this.userId,
            title: x.title,
            name: x.name,
            email: x.email,
            countryId: +x.country,
            phone: x.phone ? x.phone.toString() : '',
          });
        }
      });

      this.basicInfoDetails.addressDetailArray?.getRawValue().forEach((x) => {
        if (x.address || x.city || x.postalCode) {
          addressDetails.push({
            universalId: x.universalId,
            userId: this.userId,
            addressType: x.addressType,
            address: x.address,
            city: x.city,
            county: x.county,
            countryId: x.country,
            postalCode: x.postalCode,
          });
        }
      });

      this.userData = {
        universalId: this.userId,
        title: this.basicInfoDetails.userForm.controls.title.value,
        firstName: this.basicInfoDetails.userForm.controls.firstName.value,
        middleName: this.basicInfoDetails.userForm.controls.middleName.value,
        lastName: this.basicInfoDetails.userForm.controls.lastName.value,
        email: this.basicInfoDetails.userForm.controls.email.value,
        isEmployee: this.basicInfoDetails.userForm.controls.isEmployee.value,
        photo:
          this.basicInfoDetails.fileUploadResponseModel === undefined
            ? this.basicInfoDetails.photoUrl
            : this.basicInfoDetails.fileUploadResponseModel.fileUrl,
        capacity:
          this.capacityPermissionDetails.capacityPermissionForm.controls
            .capacity.value,
        billableRate:
          +this.capacityPermissionDetails.capacityPermissionForm.controls
            .billableRate.value,
        costRate:
          +this.capacityPermissionDetails.capacityPermissionForm.controls
            .costRate.value,
        permissionId: this.basicInfoDetails.userForm.controls.permissions.value,
        isInvitedUser: isInvitedUser,
        addresses: addressDetails,
        contacts: contactDetails,
        addToAllFutureClients:
          this.capacityPermissionDetails.capacityPermissionForm.controls
            .addToAllFutureClients.value,
        addToAllExistingClients:
          this.capacityPermissionDetails.capacityPermissionForm.controls
            .addToAllExistingClients.value,
        addToAllFutureTasks:
          this.capacityPermissionDetails.capacityPermissionForm.controls
            .addToAllFutureTasks.value,
        addToAllExistingTasks:
          this.capacityPermissionDetails.capacityPermissionForm.controls
            .addToAllExistingTasks.value,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onSave(isExit: boolean, isSaveAndInvite?: boolean): void {
    if (this.basicInfoDetails.userForm.invalid) {
      this.commonService.addValidation(this.basicInfoDetails.userForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (
        this.dataSubmit(isSaveAndInvite) &&
        (this.basicInfoDetails?.userForm.dirty ||
          this.capacityPermissionDetails?.capacityPermissionForm.dirty ||
          this.basicInfoDetails?.contactDetailArray.dirty ||
          this.basicInfoDetails?.addressDetailArray.dirty)
      ) {
        this.onUserSave(isExit);
      } else if (this.userTasksDetails.isTaskUpdate) {
        this.onUserTask(isExit);
      } else if (this.userClientsDetails.isClientUpdate) {
        this.onUserClient(isExit);
      }
    }
  }

  setHighlightData(isExit: boolean): void {
    this.commonService.setHighlightData(
      this.userId,
      isExit,
      Modules.Users,
      RoutingPath.addUser
    );
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }

  showSideListAction(val: boolean): void {
    this.isShowSideListAction = val;
  }

  toggleSideList(val: boolean): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  ngOnDestroy(): void {
    this.subscriptionRouting.unsubscribe();
    this.addUserSubscription?.unsubscribe();
    this.saveUserSubscription?.unsubscribe();
    this.cancelUserSubscription?.unsubscribe();
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }

  toggleAssignClient(): void {
    this.showAssignClients = !this.showAssignClients;
    this.spinner.show();
    this.getUserClientsDetails();
    this.triggerData();
  }

  getUserClientsDetails(): void {
    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.listParameters.filter,
      userId: this.userId,
      isUserClient: !this.showAssignClients,
    };
    this.store
      .dispatch(new GetUserClientsDetails(queryParams))
      .subscribe(() => {
        this.userClientsDetails.checkAssignedAllFee();
      });
  }

  triggerData(): void {
    setTimeout(() => {
      if (this.userId !== (Guid.EMPTY as unknown as Guid)) {
        this.getUserData$.subscribe((x) => {
          this.triggerEditBasicInfoData.next(x);
          this.triggerEditCapacityPermissionData.next(x);
        });
      }
    }, 500);
  }

  toggleAssignTask(): void {
    this.showAssignTasks = !this.showAssignTasks;
    this.spinner.show();
    this.getUserTasksDetails();
    this.triggerData();
  }

  getUserTasksDetails(): void {
    const queryParams = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: this.listParameters.filter,
      userId: this.userId,
      isUserTask: !this.showAssignTasks,
    };
    this.store.dispatch(new GetUserTasksDetails(queryParams)).subscribe(() => {
      setTimeout(() => {
        this.userTasksDetails.checkAssignedAllFee();
      }, 1500);
    });
  }

  onUserSave(isExit): void {
    this.store
      .dispatch(new SaveUser(this.userData))
      .pipe()
      .subscribe(
        (res) => {
          if (res?.user.isSuccess) {
            this.basicInfoDetails.userForm.controls.permissions.reset();
            this.setHighlightData(isExit);
            if (!isExit) {
              this.selectedIndex = 1;
              this.userId = res.user.userId;
              if (!this.isFromTaskClient) {
                this.commonService.onEditRouting(this.moduleId, this.userId, 1);
              }
              this.onCancel(true);
              this.reloadSideList.emit();
            } else {
              this.onCancel(false);
              this.commonService.onListRouting(this.moduleId);
            }
            this.commonService.onSuccess(
              NotificationTextMessage.successMessage
            );
          } else {
            this.commonService.onFailure(res.user.userResponse.statusMessage);
          }
        },
        (err) => {
          this.commonService.onFailure(err.message);
        }
      );
  }

  onUserTask(isExit) {
    this.spinner.show();

    let userTasksDataList;

    this.userTasksData$.subscribe((x) => {
      userTasksDataList = x;
    });

    this.store
      .dispatch(new SaveUserTask(this.userId, userTasksDataList))
      .pipe()
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.onSuccessResponse(isExit);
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

  onUserClient(isExit) {
    this.spinner.show();
    
    let userClientsDataList;
    
    this.userClientsData$.subscribe((x) => {
      userClientsDataList = x;
    });

    let selectedClients = userClientsDataList.filter(x=>x.isAssigned).length;

    if(this.userClientsDetails.isAllManagers )
      {
        this.isManager = true;
        this.assignedType = 1;
    } 
    else if(this.userClientsDetails.isAllRegularUsers)
    {
       this.isManager = false;
       this.assignedType = 1;
    }
    else if((!this.userClientsDetails.isAllManagers || !this.userClientsDetails.isAllRegularUsers)  && selectedClients == 0 )
    {
      this.isManager = false;
      this.assignedType = 2;
    }
    else
    {
     this.isManager = false;
     this.assignedType = 0;
    }

    this.store
      .dispatch(new SaveUserClients(this.userId, userClientsDataList, this.isManager, this.assignedType))
      .pipe()
      .subscribe(
        (res) => {
          if (res !== undefined) {
            this.onSuccessResponse(isExit);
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

  onSuccessResponse(isExit): void {
    if (!isExit) {
      this.setHighlightData(isExit);
      this.onCancel(true);
      this.commonService.onEditRouting(this.moduleId, this.userId, 1);
      this.reloadSideList.next(null);
    } else {
      this.setHighlightData(isExit);
      this.onCancel(false);
      this.commonService.onListRouting(this.moduleId);
    }
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
  }

  openInviteDialog() {
    const dialogRef = this.dialog.open(UserInviteComponent);

    dialogRef.afterClosed().subscribe((result) => {
      console.log(`Dialog result: ${result}`);
    });
  }

  addJobClick() {
    const dialogRef = this.dialog.open(AddJobsComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      this.triggerUserId.next({
        userId: this.userId,
        moduleId: this.moduleId,
      });
    });
  }
}
