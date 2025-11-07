import {
  Component,
  ElementRef,
  Injector,
  Input,
  OnInit,
  ViewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import {
  AttachmentType,
  CommonNotificationText,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  BusinessModel,
  CompanyModel,
  CompanyParameters,
  Contacts,
  Country,
  Currency,
  FileUploadRequestModel,
  FileUploadResponseModel,
  GlobalComponent,
  Language,
  MainListParameters,
  PaymentDueTerms,
  SideListModel,
  TitleModule,
  UserSettingContact,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  CommonState,
  FileUpload,
  GetCompanyList,
  GetCountryList,
  GetCurrencyList,
  GetFileAsByte,
  GetPaymentDueList,
  GetSettingsData,
  GetTitleList,
  PaymentDueState,
  SaveBasicInfo,
  SettingsState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-basic-info-settings',
  templateUrl: './basic-info-settings.component.html',
  styleUrls: ['./basic-info-settings.component.scss'],
})
export class BasicInfoSettingsComponent implements OnInit {
  isIndividualSelected = false;
  isFormSubmitted = false;
  isCompany = false;
  isDeleteFile = false;
  isContactSubmitted = false;
  isImageSelected = false;
  isContactValid = false;

  invalidIndex: number;
  basicInfoForm: FormGroup;
  formContactDetail: UntypedFormGroup;

  companyList: CompanyModel[];
  paymentDueTermsList: PaymentDueTerms[];
  languageList: Language[];
  currencyList: Currency[];
  clientList: SideListModel[];
  countryList: Country[];
  titleList: TitleModule[];
  fileList: File[];
  contactDetailList?: UserSettingContact[];

  settingData: BusinessModel;
  contactData: Contacts;
  selectedFile: File;
  fileUploadRequestModel: FileUploadRequestModel;
  fileUploadResponseModel: FileUploadResponseModel;
  contactDetailArray: any;
  primaryContact = {
    id: 0,
  };
  acceptedFileTypes = ['.gif', '.jpg', '.jpeg', '.png'];

  businessId: number;
  url: any;
  logoUrl = '';
  companySearchText = '';

  showBacklinkToInvoice = false;
  isDirty = false;
  emailRegExp =
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  tableDataSource: MatTableDataSource<AbstractControl>;
  contactDetailIds: Array<number> = [];
  userId = this.globalComponent.getLoggedInUserId();
  displayContactDetailColumns: string[] = [
    'closeButton',
    'name',
    'email',
    'phone',
    'isPrimary',
  ];
  listParameters: MainListParameters = new MainListParameters();

  @ViewChild('fileupload') fileUpload: ElementRef<HTMLInputElement>;

  @Input()
  triggerLoadBusinessData: Observable<any>;

  basicInfoSubscription: Subscription;
  commonNotificationText = CommonNotificationText;
  formBuilder: UntypedFormBuilder;
  formBuilderContact: UntypedFormBuilder;
  store: Store;
  notifier: NotificationService;
  commonService: CommonService;
  spinner: NgxSpinnerService;
  constructor(
    public injector: Injector,
    private globalComponent: GlobalComponent
  ) {
    this.formBuilder =
      this.injector.get<UntypedFormBuilder>(UntypedFormBuilder);
    this.formBuilderContact =
      this.injector.get<UntypedFormBuilder>(UntypedFormBuilder);
    this.store = this.injector.get<Store>(Store);
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.commonService = this.injector.get<CommonService>(CommonService);
    this.spinner = this.injector.get<NgxSpinnerService>(NgxSpinnerService);
  }

  ngOnInit(): void {
    this.setForm();

    this.getTitle();
    this.getPaymentDueTerms();
    this.getCountry();
    this.getCompanyList(this.companySearchText);
    this.getCurrency();
    this.getSettingData();
  }

  getSettingData(): void {
    this.spinner.show();
    this.store.dispatch(new GetSettingsData()).subscribe((x) => {
      let data = this.store.selectSnapshot(SettingsState.getSettingData);
      this.editBasicInfoSettings(data);
    });
  }

  ngOnDestroy(): void {
    this.basicInfoSubscription?.unsubscribe();
  }

  dataSubmit(): boolean {
    this.spinner.show();

    try {
      let contactDetails = new Array<any>();
      this.contactDetailArray?.getRawValue().forEach((x) => {
        if (x.name || x.email || x.phone) {
          contactDetails.push({
            universalId: x.universalId,
            title: x.title,
            name: x.name,
            email: x.email,
            phone: x.phone.toString(),
            isPrimary: x.isPrimary,
          });
        }
      });
      this.settingData = {
        id: this.businessId,
        isCompany: !this.isIndividualSelected,
        fullName: this.isIndividualSelected
          ? this.basicInfoForm.controls.fullName.value
          : this.basicInfoForm.controls.companyName.value,
        companyNumber: this.basicInfoForm.controls.companyNumber.value,
        companyVatnumber: this.basicInfoForm.controls.vatNumber.value,
        address1: this.basicInfoForm.controls.address1.value,
        address2: this.basicInfoForm.controls.address2.value,
        postalCode: this.basicInfoForm.controls.postCode.value,
        city: this.basicInfoForm.controls.city.value,
        title: this.basicInfoForm.controls.title.value,
        logo:
          this.fileUploadResponseModel === undefined
            ? this.logoUrl
            : this.fileUploadResponseModel.fileUrl,
        county: this.basicInfoForm.controls.county.value,
        countryId: this.basicInfoForm.controls.country.value,
        currencyId: +this.basicInfoForm.controls.currency.value,
        contacts: contactDetails,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }
    return true;
  }

  onSave(isExit: boolean): void {
    if (this.basicInfoForm.invalid) {
      this.commonService.addValidation(this.basicInfoForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (this.dataSubmit() && this.checkContactValidation()) {
        this.store
          .dispatch(new SaveBasicInfo(this.settingData))
          .subscribe((res: any) => {
            if (res.setting.isBasicInfoSaved) {
              if (isExit) {
                this.commonService.onListRouting(Modules.Setting);
              }
              this.commonService.headerLogoUpdate(true);
              this.getSettingData();
              this.commonService.onSuccess(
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
    }
  }

  onCancel(): void {
    this.getSettingData();
    this.ngOnInit();
  }

  editContactDetails(data: any): void {
    this.resetContactForm();
    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;
    data.forEach((item, i) => {
      this.contactDetailArray.push(this.buildOrderItemsForm(item, i));
    });

    this.setDataSource(this.contactDetailArray);
    this.contactDetailArray?.getRawValue().forEach((element, i) => {
      if (element.isPrimary) {
        this.primaryClick(i);
      }
    });
  }

  resetContactForm(): void {
    const frmArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;
    frmArray.clear();
  }

  addNewRow(): void {
    for (let i = 0; i < 1; i++) {
      this.createRow();
    }
  }

  checkValidation(index, element): boolean {
    return (element === '' || element === null) && index === this.invalidIndex;
  }

  checkValidationEmail(index, element): boolean {
    return element !== '' && element.invalid && index === this.invalidIndex;
  }

  buildOrderItemsForm(item: UserSettingContact, i): FormGroup {
    this.primaryContact.id = i;
    return this.formBuilderContact.group({
      universalId: item.universalId,
      title: item.title ? item.title : 'Mr',
      name: new FormControl<string | null>(item.name, Validators.required),
      email: new FormControl<string | null>(item.email, [
        Validators.required,
        Validators.pattern(this.emailRegExp),
      ]),
      phone: new FormControl<string>(item.phone, Validators.required),
      isPrimary: item.isPrimary,
    });
  }

  getCurrency(): void {
    this.store
      .dispatch(new GetCurrencyList())
      .pipe(
        tap(() => {
          this.currencyList = this.store.selectSnapshot(
            CommonState.getCurrency
          );
        })
      )
      .subscribe();
  }

  getPaymentDueTerms(): void {
    this.store
      .dispatch(new GetPaymentDueList())
      .pipe(
        tap(() => {
          this.paymentDueTermsList = this.store.selectSnapshot(
            PaymentDueState.getPaymentDue
          );
        })
      )
      .subscribe();
  }

  getTitle(): void {
    this.store
      .dispatch(new GetTitleList())
      .pipe(
        tap(() => {
          this.titleList = this.store.selectSnapshot(CommonState.getTitle);
        })
      )
      .subscribe();
  }

  setForm(): void {
    if (!this.isIndividualSelected) {
      this.basicInfoForm = this.formBuilder.group({
        fullName: new FormControl(''),
        address1: new FormControl('', Validators.required),
        address2: new FormControl(''),
        postCode: new FormControl(''),
        city: new FormControl(''),
        county: new FormControl(''),
        country: new FormControl(206),
        companyName: new FormControl('', Validators.required),
        companyNumber: new FormControl(''),
        vatNumber: new FormControl(''),
        logo: new FormControl(),
        contactTitle: new FormControl('Mr'),
        title: new FormControl('Mr'),
        currency: new FormControl(37, Validators.required),
      });
    }
    if (this.isIndividualSelected) {
      this.basicInfoForm = this.formBuilder.group({
        fullName: new FormControl('', Validators.required),
        address1: new FormControl('', Validators.required),
        address2: new FormControl(''),
        postCode: new FormControl(''),
        city: new FormControl(''),
        county: new FormControl(''),
        country: new FormControl(206),
        companyName: new FormControl(''),
        companyNumber: new FormControl(''),
        vatNumber: new FormControl(''),
        logo: new FormControl(),
        contactTitle: new FormControl('Mr'),
        title: new FormControl('Mr'),
        currency: new FormControl(37, Validators.required),
      });
    }

    this.url = '';
    this.logoUrl = '';
    this.setContactForm(true);
  }

  setContactForm(addNewRow: boolean): void {
    this.formContactDetail = new FormGroup({
      contactDetailArray: new UntypedFormArray([]),
    });

    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;

    this.setDataSource(this.contactDetailArray);
    if (addNewRow) this.createRow();
    this.primaryClick(0);
  }

  createRow(): void {
    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;

    this.contactDetailArray.push(this.createItem());

    this.setDataSource(this.contactDetailArray);
  }

  setDataSource(array: UntypedFormArray): void {
    this.tableDataSource = new MatTableDataSource(array.controls);
  }

  createItem(): FormGroup {
    return this.formBuilder.group({
      universalId: new FormControl(Guid.EMPTY as unknown as Guid),
      title: new FormControl<string | null>('Mr', Validators.required),
      name: new FormControl<string | null>(''),
      email: new FormControl<string | null>(''),
      phone: new FormControl(''),
      isPrimary: new FormControl<boolean | null>(false, Validators.required),
    });
  }

  onDeletePhoto(): void {
    this.isImageSelected = false;
    this.isDeleteFile = true;
    this.fileUpload.nativeElement.value = '';
    this.basicInfoForm.markAsDirty();
    this.url = '';
    this.logoUrl = '';
    this.fileUploadResponseModel.fileUrl = '';
  }

  onChange(event: any): void {
    this.isIndividualSelected = event.checked;
  }

  onCompanySelection(event: any): void {
    this.basicInfoForm.controls.companyNumber.setValue(
      this.companyList.find((x) => x.name === event.option.value)?.companyNumber
    );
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

  get getFormControls(): any {
    return this.basicInfoForm.controls;
  }

  onCompanySearch(event: any): void {
    this.companySearchText = this.basicInfoForm.controls.companyName.value;
    this.getCompanyList(this.companySearchText);
  }

  getCompanyParameters(companySearchText: string) {
    const queryParams: CompanyParameters = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      companyName: companySearchText,
    };

    return queryParams;
  }

  getCompanyList(companySearchText: string): void {
    this.store
      .dispatch(
        new GetCompanyList(this.getCompanyParameters(companySearchText))
      )

      .subscribe((res) => {
        this.companyList = res.common.country;
      });
  }

  onKeyUp(): void {
    this.basicInfoForm.patchValue({ companyNumber: null });
  }

  checkContactValidation(): boolean {
    let isValid = true;
    this.contactDetailArray?.getRawValue().forEach((x, i) => {
      if (
        this.contactDetailArray.controls[i].invalid &&
        this.contactDetailArray.controls[i].get('isPrimary').value
      ) {
        this.spinner.hide();
        this.commonService.addValidation(this.contactDetailArray.controls[i]);
        this.commonService.onFailure(NotificationTextMessage.validationMessage);
        isValid = false;
      }
    });

    return isValid;
  }

  onDeleteContactDetail(index: number, ele: any): void {
    if (
      ele &&
      ele.controls.universalId.value !==
        this.globalComponent.getDefaultUniversalId()
    ) {
      const universalId = ele.controls.universalId.value;
      this.contactDetailIds.push(universalId);
    }
    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;
    if (this.contactDetailArray.length > 1) {
      this.contactDetailArray.removeAt(index);
    }
    this.setDataSource(this.contactDetailArray);
    this.primaryClick(0);
    this.contactDetailArray.markAsDirty();
  }

  addValidationsForContact(isPrimary: boolean, index): void {
    if (isPrimary) {
      this.contactDetailArray.controls[index]['controls'].name.setValidators([
        Validators.required,
      ]);
      this.contactDetailArray.controls[index][
        'controls'
      ].name.updateValueAndValidity();
      this.contactDetailArray.controls[index]['controls'].email.setValidators([
        Validators.required,
        Validators.pattern(this.emailRegExp),
      ]);
      this.contactDetailArray.controls[index][
        'controls'
      ].email.updateValueAndValidity();
      this.contactDetailArray.controls[index]['controls'].phone.setValidators([
        Validators.required,
      ]);
      this.contactDetailArray.controls[index][
        'controls'
      ].phone.updateValueAndValidity();
    } else {
      this.contactDetailArray.controls[index][
        'controls'
      ].name.clearValidators();
      this.contactDetailArray.controls[index][
        'controls'
      ].name.updateValueAndValidity();
      this.contactDetailArray.controls[index][
        'controls'
      ].email.clearValidators();
      this.contactDetailArray.controls[index][
        'controls'
      ].email.updateValueAndValidity();
      this.contactDetailArray.controls[index][
        'controls'
      ].phone.clearValidators();
      this.contactDetailArray.controls[index][
        'controls'
      ].phone.updateValueAndValidity();
    }
  }

  primaryClick(index, isPrimaryClick?: boolean): void {
    this.primaryContact.id = index;
    this.contactDetailArray?.getRawValue().forEach((item, i) => {
      this.contactDetailArray.controls[i]['controls'].isPrimary.setValue(false);
      if (i === index) {
        item.isPrimary = true;
        this.addValidationsForContact(item.isPrimary, i);
        this.contactDetailArray.controls[i]['controls'].isPrimary.setValue(
          true
        );
      } else {
        this.addValidationsForContact(false, i);
      }
    });
    if (isPrimaryClick) {
      this.contactDetailArray.markAsDirty();
    }
  }
  onCompanySelected(): void {
    this.isIndividualSelected = false;
    this.basicInfoForm.controls.companyName.setValidators(Validators.required);
    this.basicInfoForm.controls.companyName.updateValueAndValidity();
    this.basicInfoForm.controls.fullName.setValidators([]);
    this.basicInfoForm.controls.fullName.updateValueAndValidity();
    this.basicInfoForm.controls.fullName.clearValidators();
  }

  onIndividualSelected(): void {
    this.isIndividualSelected = true;

    this.basicInfoForm.controls.fullName.setValidators(Validators.required);
    this.basicInfoForm.controls.fullName.updateValueAndValidity();
    this.basicInfoForm.controls.companyName.setValidators([]);
    this.basicInfoForm.controls.companyName.updateValueAndValidity();
    this.basicInfoForm.controls.companyName.clearValidators();
  }

  getCountry(): void {
    this.store.dispatch(new GetCountryList()).subscribe((res) => {
      this.countryList = res.common.country;
    });
  }

  editBasicInfoSettings(data): void {
    this.businessId = data.id;
    this.basicInfoForm.patchValue({
      fullName: data?.isCompany ? '' : data?.fullName,
      address1: data.address1,
      address2: data.address2,
      postCode: data.postalCode,
      city: data.city,
      companyName: data?.fullName ?? null,
      companyNumber: data.companyNumber,
      vatNumber: data.companyVatnumber,
      county: data.county,
      country: data.countryId,
      contactTitle: data.contactTitle,
      title: data.title ?? 'Mr',
      currency: data.currencyId === null ? 37 : data.currencyId,
    });

    this.isIndividualSelected = data?.isCompany ? false : true;
    this.logoUrl = data.logo;
    if (data.logo) {
      this.store.dispatch(new GetFileAsByte(data.logo)).subscribe(
        (data) => {
          this.url = data.common.fileByteUrl;
          this.isImageSelected = this.url ? true : false;
        },
        (error) => {
          this.url = '';
          this.isImageSelected = this.url ? true : false;
        }
      );
    } else {
      this.url = '';
      this.isImageSelected = this.url ? true : false;
    }

    this.isIndividualSelected = !data.isCompany;

    this.editContactDetails(data.contacts);
  }

  onPhoneInput(event: Event) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9\+\-\(\)\s]/g, '');
  }
}
