import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import {
  AttachmentType,
  AuthorizedRole,
  CommonNotificationText,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  AddressModel,
  Contacts,
  Country,
  FileUploadRequestModel,
  FileUploadResponseModel,
  GlobalComponent,
  TitleModule,
  UserPermission,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  CommonState,
  FileUpload,
  GetCountryList,
  GetFileAsByte,
  GetTitleList,
  GetUserPermissionsList,
  UserState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { UserPermissionsComponent } from '../../user-permissions/user-permissions.component';

@Component({
  selector: 'app-user-basic-info',
  templateUrl: './user-basic-info.component.html',
  styleUrls: ['./user-basic-info.component.scss'],
})
export class UserBasicInfoComponent implements OnInit {
  @Input() triggerEditBasicInfoData: Observable<any>;
  emailRegExp =
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  userId = Guid.EMPTY as unknown as Guid;
  userForm: FormGroup;
  formContactDetail: UntypedFormGroup;
  formAddressDetail: UntypedFormGroup;
  contactDetailArray: any;
  addressDetailArray: any;
  isEmployeeSelected = false;
  titleList: TitleModule[];
  permissionList: UserPermission[];
  authorizedRole = AuthorizedRole;
  loggedInUserId = this.globalComponent.getLoggedInUserId();
  isFormSubmitted = false;

  url: any;
  photoUrl = '';
  fileUploadRequestModel: FileUploadRequestModel;
  fileUploadResponseModel: FileUploadResponseModel;
  isImageSelected = false;
  isRemoveFiles = false;
  selectedFile: File;
  fileList: File[];
  acceptedFileTypes = ['.gif', '.jpg', '.jpeg', '.png'];
  @ViewChild('fileupload') fileUpload: ElementRef<HTMLInputElement>;
  isUserActive: boolean = false;
  permissionId: number;
  countryList: Country[];
  countryCodeList: Country[];
  commonNotificationText = CommonNotificationText;

  //#region address details
  addressTableDataSource: MatTableDataSource<AbstractControl>;

  displayAddressDetailColumns: string[] = [
    'addressType',
    'address',
    'city',
    'county',
    'country',
    'postalCode',
  ];
  //#endregion

  //#region contact information
  contactTableDataSource: MatTableDataSource<AbstractControl>;
  contactDetailIds: Array<number> = [];
  displayContactDetailColumns: string[] = ['name', 'email', 'phone'];
  contactDetailList?: Contacts[];
  //#endregion

  constructor(
    private formBuilder: UntypedFormBuilder,
    private store: Store,
    private notifier: NotificationService,
    public commonService: CommonService,
    public dialog: MatDialog,
    public globalComponent: GlobalComponent
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getTitles();
    this.bindPermissionList();
    this.getCountry();
    this.triggerEditBasicInfoData.subscribe((data) => {
      if (data) {
        this.isUserActive = data.identityUserId || data.isInvitedUser;
        this.setForm();
        this.editUser(data);
        setTimeout(() => {
          this.editContactDetails(data.contacts);
          this.editAddressDetails(data.addresses);
        }, 500);
      }
    });
  }

  setForm(): void {
    this.userForm = this.formBuilder.group({
      title: new FormControl('Mr'),
      firstName: new FormControl({ value: '', disabled: this.isUserActive }, [
        Validators.required,
      ]),
      middleName: new FormControl({ value: '', disabled: this.isUserActive }),
      lastName: new FormControl({ value: '', disabled: this.isUserActive }),
      email: new FormControl({ value: '', disabled: this.isUserActive }, [
        Validators.required,
        Validators.pattern(this.emailRegExp),
      ]),
      photo: new FormControl<string | null>(''),
      isEmployee: new FormControl(false),
      permissions: new FormControl(3, [Validators.required]),
    });
    this.url = '';
    this.photoUrl = '';
    this.isImageSelected = false;

    this.setAddressForm(true);
    this.setContactForm(true);
  }

  editUser(data): void {
    this.userId = data.universalId;
    this.permissionId = data.permissionId;
    this.userForm.patchValue({
      title: data.title,
      firstName: data.firstName,
      middleName: data.middleName ?? '',
      lastName: data.lastName,
      email: data.email,
      isEmployee: data.isEmployee,
      permissions: data.permissionId,
    });

    this.isEmployeeSelected = this.userForm.controls.isEmployee.value;
    this.photoUrl = data.photo;

    if (this.loggedInUserId === this.userId) {
      this.userForm.controls['permissions'].disable();
    }

    if (data.photo) {
      this.store.dispatch(new GetFileAsByte(data.photo)).subscribe(
        (data) => {
          this.url = data.common.fileByteUrl;
          this.isImageSelected = this.url;
        },
        (error) => {
          this.url = '';
          this.isImageSelected = this.url;
        }
      );
    } else {
      this.url = '';
      this.isImageSelected = this.url;
    }
  }

  editContactDetails(data: any): void {
    this.resetContactForm();
    if (data && data.length > 0) {
      this.contactDetailArray = this.formContactDetail.get(
        'contactDetailArray'
      ) as UntypedFormArray;

      data.forEach((item, i) => {
        this.contactDetailArray.push(this.buildOrderItemsForm(item, i));
      });

      this.setDataSource(this.contactDetailArray);
    } else {
      this.createRow();
    }
  }

  resetContactForm(): void {
    const frmArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;
    frmArray.clear();
  }

  onEmployeeSelected(isEmployeeSelected: boolean): void {
    this.userForm?.markAsDirty();
    this.isEmployeeSelected = isEmployeeSelected;
  }

  getCountry(): void {
    this.store
      .dispatch(new GetCountryList())

      .subscribe((res) => {
        this.countryList = res.common.country;
        this.countryCodeList = res.common.country;
      });
  }

  getTitles(): void {
    this.store
      .dispatch(new GetTitleList())
      .pipe(
        tap(() => {
          this.titleList = this.store.selectSnapshot(CommonState.getTitle);
        })
      )
      .subscribe();
  }

  bindPermissionList(): void {
    this.store
      .dispatch(new GetUserPermissionsList())
      .pipe(
        tap(() => {
          this.permissionList = this.store.selectSnapshot(
            UserState.getUserPermissions
          )!;
        })
      )
      .subscribe();
  }

  openDialog() {
    if (this.userForm.controls.permissions.dirty) {
      this.commonService.onFailure(
        NotificationTextMessage.permissionChangeAndNotSave
      );
    } else {
      const dialogRef = this.dialog.open(UserPermissionsComponent, {
        data: {
          permissionId: this.userForm.controls.permissions.value,
          userId: this.userId,
        },
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result) {
          this.commonService.onSuccess(NotificationTextMessage.successMessage);
        }
      });
    }
  }

  onSelectionChange(type: number): void {
    this.contactDetailArray.controls[0]['controls'].title.setValue(type);
  }

  onKeyUpEvent(): void {
    this.contactDetailArray.controls[0]['controls'].name.setValue(
      this.userForm.controls.firstName.value +
        ' ' +
        this.userForm.controls.middleName.value +
        ' ' +
        this.userForm.controls.lastName.value
    );
  }

  onEmailKeyUpEvent(): void {
    this.contactDetailArray.controls[0]['controls'].email.setValue(
      this.userForm.controls.email.value
    );
  }

  get getFormControls(): any {
    return this.userForm.controls;
  }

  // #region  file upload
  deletePhoto(): void {
    this.isImageSelected = false;
    this.isRemoveFiles = true;
    this.userForm.markAsDirty();
    this.fileUpload.nativeElement.value = '';
    this.url = '';
    this.photoUrl = '';
    this.userForm.controls.photo.setValue('');
    this.fileUploadResponseModel = { fileUrl: '', fileName: '', fileSize: '' };
  }

  onFileSelected(event: any): void {
    if (!event.target.files || !event.target.files.length) {
      return;
    }

    this.selectedFile = event.target.files[0];
    if (this.selectedFile.size / 1024 / 1024 < 5) {
      this.isImageSelected = true;
      this.saveFile(event.target.files[0]);

      const reader = new FileReader();
      reader.readAsDataURL(event.target.files[0]);
      reader.onload = (event) => {
        this.url = reader.result;
      };
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.fileSize5mb
      );
    }
  }

  saveFile(file: File): void {
    this.fileList = [];
    this.fileList.push(file);

    this.fileUploadRequestModel = {
      userId: this.userId,
      file: this.fileList,
      attachmentType: AttachmentType.Users,
    };

    this.store
      .dispatch(new FileUpload(this.fileUploadRequestModel))
      .pipe(
        tap((data) => {
          this.fileUploadResponseModel = data.common.fileUploadRequestModel[0];
        })
      )
      .subscribe();
  }

  get accept(): string {
    return this.acceptedFileTypes?.join(', ') ?? '';
  }
  // #endregion

  //#region address details
  setAddressForm(addNewRow: boolean): void {
    this.formAddressDetail = new FormGroup({
      addressDetailArray: new UntypedFormArray([]),
    });

    this.addressDetailArray = this.formAddressDetail.get(
      'addressDetailArray'
    ) as UntypedFormArray;

    this.setAddressDataSource(this.addressDetailArray);
    if (addNewRow) this.createAddressDetailRow();
  }

  createAddressDetailRow(): void {
    this.addressDetailArray = this.formAddressDetail.get(
      'addressDetailArray'
    ) as UntypedFormArray;

    this.addressDetailArray.push(this.createAddressItem());

    this.setAddressDataSource(this.addressDetailArray);
  }

  createAddressItem(): FormGroup {
    return this.formBuilder.group({
      universalId: new FormControl(Guid.EMPTY as unknown as Guid),
      addressType: new FormControl<string | null>('Business'),
      address: new FormControl<string | null>(''),
      city: new FormControl<string | null>(''),
      county: new FormControl<string | null>(''),
      country: new FormControl<number | null>(206),
      postalCode: new FormControl<number | null>(null),
    });
  }

  setAddressDataSource(array: UntypedFormArray): void {
    this.addressTableDataSource = new MatTableDataSource(array.controls);
  }

  editAddressDetails(data: any): void {
    this.resetAddressForm();
    if (data && data.length > 0) {
      this.addressDetailArray = this.formAddressDetail.get(
        'addressDetailArray'
      ) as UntypedFormArray;

      data.forEach((item, i) => {
        this.addressDetailArray.push(this.buildAddressForm(item, i));
      });

      this.setAddressDataSource(this.addressDetailArray);
    } else {
      this.createAddressDetailRow();
    }
  }

  buildAddressForm(item: AddressModel, i): FormGroup {
    return this.formBuilder.group({
      universalId: item.universalId,
      addressType: item.addressType ? item.addressType : 'Business',
      address: item.address,
      city: item.city,
      county: item.county,
      country: item.countryId,
      postalCode: item.postalCode,
    });
  }

  addNewArressDetailRow(): void {
    for (let i = 0; i < 1; i++) {
      this.createAddressDetailRow();
    }
  }

  onDeleteAddressDetail(index: number, element: any): void {
    this.addressDetailArray = this.formAddressDetail.get(
      'addressDetailArray'
    ) as UntypedFormArray;
    this.addressDetailArray.removeAt(index);
    this.setAddressDataSource(this.addressDetailArray);
    this.addressDetailArray.markAsDirty();
  }

  resetAddressForm(): void {
    const frmArray = this.formAddressDetail.get(
      'addressDetailArray'
    ) as UntypedFormArray;
    frmArray.clear();
  }
  //#endregion

  //#region User Contact Details

  setContactForm(addNewRow: boolean): void {
    this.formContactDetail = new FormGroup({
      contactDetailArray: new UntypedFormArray([]),
    });

    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;

    this.setDataSource(this.contactDetailArray);
    if (addNewRow) this.createRow();
  }

  createRow(): void {
    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;

    this.contactDetailArray.push(this.createItem());

    this.setDataSource(this.contactDetailArray);
  }

  createItem(): FormGroup {
    return this.formBuilder.group({
      id: new FormControl(Guid.EMPTY as unknown as Guid),
      title: new FormControl<string | null>('Mr', Validators.required),
      name: new FormControl<string | null>(''),
      email: new FormControl<string | null>(''),
      country: new FormControl<number | null>(206),
      phone: new FormControl(''),
      isPrimary: new FormControl<boolean | null>(false, Validators.required),
      contactId: new FormControl<number | null>(0, Validators.required),
    });
  }

  setDataSource(array: UntypedFormArray): void {
    this.contactTableDataSource = new MatTableDataSource(array.controls);
  }

  get getContactFormControls(): any {
    let formArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;
    return formArray.controls;
  }

  buildOrderItemsForm(item: Contacts, i): FormGroup {
    return this.formBuilder.group({
      id: item.universalId,
      title: item.title ? item.title : 'Mr',
      name: new FormControl<string | null>(item.name),
      email: new FormControl<string | null>(item.email),
      country: item.countryId ? item.countryId : 206,
      phone: new FormControl<string>(item.phone),
    });
  }

  //#endregion

  keyPress(event: any) {
    const pattern = /[0-9\+\-\()\ ]/;

    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  validateInput(event: any): void {
    const pastedValue = (
      event.clipboardData || window['clipboardData']
    ).getData('text');
    if (!pastedValue.match(/^[\d()+\- ]+$/)) {
      event.preventDefault();
    }
  }
}
