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
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatTableDataSource } from '@angular/material/table';
import {
  AttachmentType,
  CheckDuplicateBy,
  ClientType,
  CommonNotificationText,
  Modules,
  NotificationHeader,
  NotificationTextMessage,
} from '@app/core/enums';
import {
  AddressModel,
  CompanyModel,
  CompanyParameters,
  Contacts,
  Country,
  Currency,
  DuplicateExistModel,
  FileUploadRequestModel,
  GlobalComponent,
  MainListParameters,
  MyAdminCompanyModel,
  MyadminCompanyParameters,
  PaymentDueTerms,
  TitleModule,
} from '@app/core/models';
import { CommonService, NotificationService } from '@app/core/services';
import {
  CommonState,
  FileUpload,
  GetClientTypes,
  GetCompanyList,
  GetCountryList,
  GetCurrencyList,
  GetFileAsByte,
  GetMyAdminCompanyList,
  GetNextCodeByModuleId,
  GetPaymentDueList,
  GetSettingsData,
  GetTitleList,
  GetVatScheme,
  GetVatSubmitType,
  IsDuplicateExist,
  PaymentDueState,
  SettingsState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MY_DATE_FORMATS } from '../../../export-settings/export-settings.component';

@Component({
  selector: 'app-client-basic-info',
  templateUrl: './client-basic-info.component.html',
  styleUrls: ['./client-basic-info.component.scss'],

  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class ClientBasicInfoComponent implements OnInit {
  clientForm: FormGroup;
  formContactDetail: UntypedFormGroup;
  formAddressDetail: UntypedFormGroup;
  contactDetailArray: any;
  addressDetailArray: any;

  isIndividualSelected = false;
  isImageSelected = false;

  companySearchText = '';
  isEdit:boolean = false;
  url: any;
  logoUrl = '';
  countryList: Country[];
  titleList: TitleModule[];
  clientTypeList: any[] = [];
  companyList: CompanyModel[];
  myAdmincompanyList: MyAdminCompanyModel[];
  fileList: File[];
  fileUploadRequestModel: FileUploadRequestModel;
  paymentDueTermsList: PaymentDueTerms[];
  acceptedFileTypes = ['.jpg', '.jpeg', '.png'];
  commonNotificationText = CommonNotificationText;
  clientType = ClientType;
  vatSchemeList: any[] = [];
  vatSubmitTypeList: any[] = [];
  clientTypeId = '1';
  moduleId = Modules.Clients;
  nextCode = '';
  isDuplicateClient = false;
  monthList: string[] = [];
  dayList: any[] = [];
  businessName = '';
  clientId = Guid.EMPTY as unknown as Guid;
  isFromMyadmin :number = 0;

  @ViewChild('fileupload') fileUpload: ElementRef<HTMLInputElement>;

  //#region contact information
  tableDataSource: MatTableDataSource<AbstractControl>;
  contactDetailIds: Array<number> = [];
  displayContactDetailColumns: string[] = [
    'closeButton',
    'name',
    'email',
    'phone',
    'isPrimary',
  ];
  contactDetailList?: Contacts[];
  currencyList: Currency[];
  primaryContact = {
    id: 0,
  };
  module: string;
  emailPattern = '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+.[A-Za-z]{2,4}$';
  emailRegExp =
    /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  //#endregion

  //#region address details
  addressTableDataSource: MatTableDataSource<AbstractControl>;

  displayAddressDetailColumns: string[] = [
    'closeButton',
    'addressType',
    'address',
    'city',
    'county',
    'country',
    'postalCode',
  ];
  //#endregion

  @Input() triggerEditClientBasicInfoData: Observable<any>;
  listParameters: MainListParameters = new MainListParameters();

  constructor(
    private formBuilder: UntypedFormBuilder,
    private globalComponent: GlobalComponent,
    private store: Store,
    private notifier: NotificationService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.listParameters.pageSize = 20;
    this.getPaymentDueTerms();
    this.getNextCodeByModuleId();
    this.setForm();
    this.getSettingsData();
    this.bindMonthList();
    this.bindDayList();
    this.url = '';
    this.logoUrl = '';
    this.isImageSelected = false;
    this.triggerEditClientBasicInfoData?.subscribe((data) => {
      this.editClient(data);
      setTimeout(() => {
        this.editContactDetails(data.contacts);
        this.editAddressDetails(data.addresses);
      }, 500);
    });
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

  editClient(res): void {
    this.clientId = res.universalId;
    // this.isIndividualSelected = res?.clientTypeId === ClientType.Individual;
    this.isEdit = true;
    this.onCompanySelected(res?.clientTypeId);
    this.getMyAdminCompanyList(this.companySearchText,ClientType[res?.clientTypeId]);
    this.clientForm.patchValue({
      // fullName:
      //   res?.clientTypeId !== ClientType.Individual ? '' : res?.fullName,
      address: res?.address,
      companyNumber: res?.companyNumber,
      companyName: res?.fullName ? res?.fullName : '',
      vatNumber: res?.vatnumber,
      clientCode: res?.clientCode,
      paymentDue: res?.paymentDueTermsId,
      name: res?.contacts[0]?.name,
      email: res?.contacts[0]?.email,
      phone: res?.contacts[0]?.phone,
      title: res?.title,
      currency: res?.prefferedCurrencyId,
      addToAllFutureTasks: res?.addToAllFutureTasks ?? false,
      addToAllExistingTasks: res?.addToAllExistingTasks,
      addToAllFutureUsers: res?.addToAllFutureUsers ?? false,
      addToAllExistingUsers: res?.addToAllExistingUsers,
      //  logo: res?.logo,
        businessStartDate: res?.businessStartDate,
        bookStartDate: res?.bookStartDate,
        yearEndMonth: res?.yearEndMonth,
        yearEndDate: res?.yearEndDate,
        utrNumber: res?.utrnumber,
        vatSchemeId: res?.vatschemeId,
        vatRegNumber: res?.vatregNumber,
        vatRegistrationDate: res?.vatregistrationDate,
        vatSubmitTypeId: res?.vatsubmitTypeId,
        accountOfficeRefNumber: res?.accountOfficeRefNumber,
        payeRefNumber: res?.payeRefNumber,
      assignAsDirector: res?.assignAsDirector,
      isShowVat: res?.isShowVat,
      nationalInsuranceNo: res?.nationalInsuranceNo,
      dateOfBirth: res?.dateOfBirth,
    });
    this.logoUrl = res.logo;
    this.clientTypeId = res?.clientTypeId.toString();
    if (res.logo) {
      this.store.dispatch(new GetFileAsByte(res.logo)).subscribe(
        (res) => {
          this.url = res.common.fileByteUrl;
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

  getCountry(): void {
    this.store
      .dispatch(new GetCountryList())

      .subscribe((res) => {
        this.countryList = res.common.country;
      });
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

  getPaymentDueTerms(): void {
    this.store
      .dispatch(new GetPaymentDueList())
      .pipe(
        tap(() => {
          this.paymentDueTermsList = this.store.selectSnapshot(
            PaymentDueState.getPaymentDue
          );
          this.clientForm.controls.paymentDue.setValue(
            this.paymentDueTermsList[0].universalId
          );
        })
      )
      .subscribe();
  }

  getNextCodeByModuleId(): void {
    this.store
      .dispatch(new GetNextCodeByModuleId(this.moduleId))
      .pipe(
        tap(() => {
          this.nextCode = this.store.selectSnapshot(SettingsState.getNextCode);
          this.clientForm.controls.clientCode.setValue(this.nextCode);
        })
      )
      .subscribe();
  }

  setForm(): void {

      this.clientForm = this.formBuilder.group({
        fullName: new FormControl<string | null>(''),
        name: new FormControl<string | null>(''),
        paymentDue: new FormControl<number | null>(1),
        currency: new FormControl<number | null>(null, [Validators.required]),
        companyName: new FormControl<string | null>('', Validators.required),
        companyNumber: new FormControl<string | null>(''),
        vatNumber: new FormControl<string | null>(''),
        clientCode: new FormControl<string | null>('', [Validators.required]),
        title: new FormControl<string | null>('Mr'),
        businessStartDate: new FormControl<string | null>(null),
        bookStartDate: new FormControl<string | null>(null),
        yearEndMonth: new FormControl<number | null>(1),
        yearEndDate: new FormControl<number | null>(1),
        utrNumber: new FormControl<string | null>(null),
        vatSchemeId: new FormControl<number | null>(null),
        vatRegNumber: new FormControl<string | null>(null),
        vatRegistrationDate: new FormControl<string | null>(null),
        vatSubmitTypeId: new FormControl<number | null>(null),
        accountOfficeRefNumber: new FormControl<string | null>(''),
        payeRefNumber: new FormControl<string | null>(''),
        assignAsDirector: new FormControl<string | null>(''),
        isShowVat: new FormControl<boolean | null>(false),
        nationalInsuranceNo: new FormControl<string | null>(''),
        dateOfBirth: new FormControl<string | null>(null),
        logo: new FormControl(),
        addToAllFutureTasks: new FormControl<boolean>(true),
        addToAllExistingTasks: new FormControl<boolean>(true),
        addToAllFutureUsers: new FormControl<boolean>(true),
        addToAllExistingUsers: new FormControl<boolean>(true),
      });
    

    this.getCurrency();
    this.getTitle();
    this.getClientTypes();
    this.getVatScheme();
    this.getVatSubmitType();
    this.getCountry();
    // this.getCompanyList(this.companySearchText);
    this.getMyAdminCompanyList(this.companySearchText,ClientType[this.clientTypeId]);
    this.onCompanySelected(this.clientTypeId);
    this.setContactForm(true,[]);
    this.setAddressForm(true);
  }

  getCurrency(): void {
    this.store
      .dispatch(new GetCurrencyList())
      .pipe(
        tap(() => {
          this.currencyList = this.store.selectSnapshot(
            CommonState.getCurrency
          );
          this.clientForm.controls.currency.setValue(this.currencyList[0].id);
        })
      )
      .subscribe();
  }

  setContactForm(addNewRow: boolean,contactList: any[] = []): void {
    let primaryIndex = 0;
    this.formContactDetail = new FormGroup({
      contactDetailArray: new UntypedFormArray([]),
    });

    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;

    if(contactList.length > 0){
      contactList.forEach((contact,index) => {
        const group = this.createItem();
        group.patchValue(contact);
        this.contactDetailArray.push(group);
        if (contact.isPrimary) {
          primaryIndex = index;
        }
      });
    }
    else{
      if (addNewRow) this.createRow();
    }
    this.setDataSource(this.contactDetailArray);
    this.primaryClick(primaryIndex);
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

  get getFormControls(): any {
    return this.clientForm.controls;
  }

  get getContactFormControls(): any {
    let formArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;
    return formArray.controls;
  }

  buildOrderItemsForm(item: Contacts, i): FormGroup {
    this.primaryContact.id = i;
    return this.formBuilder.group({
      id: item.universalId,
      title: item.title ? item.title : 'Mr',
      name: new FormControl<string | null>(item.name, Validators.required),
      email: new FormControl<string | null>(item.email, [
        Validators.required,
        Validators.pattern(this.emailRegExp),
      ]),
      phone: new FormControl<string>(item.phone),
      isPrimary: item.isPrimary,
    });
  }

  getCompanyParameters(companySearchText: string) {
    const queryParams: CompanyParameters = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      companyName: companySearchText,
    };

    return queryParams;
  }

  getMyadminCompanyParameters(companySearchText: string,companyType:string) {
    const queryParams: MyadminCompanyParameters = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      companyName: companySearchText,
      companyType:companyType
    };

    return queryParams;
  }

  getCompanyList(companySearchText: string): void {
    this.store
      .dispatch(
        new GetCompanyList(this.getCompanyParameters(companySearchText))
      )
      .subscribe((res) => {
        this.companyList = res.common.company;
      });
  }

  getMyAdminCompanyList(companySearchText: string,companyType:string): void {
    this.store
      .dispatch(
        new GetMyAdminCompanyList(this.getMyadminCompanyParameters(companySearchText,companyType))
      )
      .subscribe((res) => {
        const companies = res.common.MyAdmincompany.data;
        // Map FullName to name in each contact
        this.myAdmincompanyList = companies.map(company => {
          const contacts = company.contacts?.map(contact => ({
            ...contact,
            name: contact.fullName 
          })) || [];
  
          return {
            ...company,
            contacts
          };
        });
      });
  }

  ChangeCompanyTypeSelection(type :any){
    this.isFromMyadmin = type.value;
    this.companySearchText = '';
      if(type.value == 0){
        this.getMyAdminCompanyList(this.companySearchText,ClientType[this.clientTypeId]);

        if(!this.isEdit){
          this.clientForm.get('companyName')?.reset(null);
          this.resetBusinessDetailsForm();
        }
      }
      else{
        this.getCompanyList(this.companySearchText);
        if(!this.isEdit){
          this.clientForm.get('companyName')?.reset(null);
          this.resetBusinessDetailsForm();
        }
      }
  }

  resetBusinessDetailsForm(): void {
    // this.clientForm.get('companyName')?.reset(null);
    this.clientForm.get('companyNumber')?.reset(null);
    this.clientForm.get('businessStartDate')?.reset(null);
    this.clientForm.get('bookStartDate')?.reset(null);
    this.clientForm.get('yearEndMonth')?.reset(1); 
    this.clientForm.get('yearEndDate')?.reset(1);
    this.clientForm.get('utrNumber')?.reset('');
    this.clientForm.get('vatSchemeId')?.reset('');
    this.clientForm.get('vatRegNumber')?.reset('');
    this.clientForm.get('vatRegistrationDate')?.reset(null);
    this.clientForm.get('vatSubmitTypeId')?.reset('');
    this.clientForm.get('accountOfficeRefNumber')?.reset('');
    this.clientForm.get('payeRefNumber')?.reset('');

    this.setContactForm(true,[]);
    this.setAddressForm(true);
  }
  onCompanySelection(event: any): void {
    this.resetBusinessDetailsForm();
    if(this.isFromMyadmin == 1){

        this.clientForm.controls.companyNumber.setValue(
          this.companyList.find((x) => x.name === event.option.value)?.companyNumber
        );
    
        this.addressDetailArray.controls[0]['controls'].address.setValue(
          this.companyList.find((x) => x.name === event.option.value)?.address
        );
    
        this.addressDetailArray.controls[0]['controls'].city.setValue(
          this.companyList.find((x) => x.name === event.option.value)?.city
        );
    
        this.addressDetailArray.controls[0]['controls'].county.setValue(
          this.companyList.find((x) => x.name === event.option.value)?.county
        );
    
        const countryid = this.companyList.find(
          (x) => x.name === event.option.value
        )?.countryId;
    
        this.addressDetailArray.controls[0]['controls'].country.setValue(
          this.countryList.find((x) => x.id === countryid)?.id ?? 206
        );
    
        this.addressDetailArray.controls[0]['controls'].postalCode.setValue(
          this.companyList.find((x) => x.name === event.option.value)?.postalCode
        );
    }
    else{

      const selectedCompany = this.myAdmincompanyList.find(
        (x) => x.companyName === event.option.value
      );

      const contactList = selectedCompany?.contacts ?? [];


      if (selectedCompany?.companyNumber && selectedCompany.companyNumber.length > 0){
        this.clientForm.controls.companyNumber.setValue(
          selectedCompany.companyNumber
        );
      }

      this.clientForm.controls.utrNumber.setValue(
        this.myAdmincompanyList.find((x) => x.companyName === event.option.value)?.utrnumber
      );

      if(selectedCompany?.vatschemeId){
        this.clientForm.controls.vatSchemeId.setValue(
          selectedCompany.vatschemeId
        );
      }
     
      if(selectedCompany?.vatregNumber && selectedCompany.vatregNumber.length > 0){
        this.clientForm.controls.vatRegNumber.setValue(
         selectedCompany.vatregNumber
        );
      }

      this.clientForm.controls.businessStartDate.setValue(
        selectedCompany?.businessStartDate
      );

      this.clientForm.controls.bookStartDate.setValue(
        selectedCompany?.bookStartDate
      );

      this.clientForm.controls.yearEndMonth.setValue(
        selectedCompany?.yearEndMonth
      );

      this.clientForm.controls.yearEndDate.setValue(
        selectedCompany?.yearEndDate
      );

      const minDaet = new Date(1753, 0, 1);
      if(selectedCompany?.vatregistrationDate){
        const vatRegDaet = new Date(selectedCompany?.vatregistrationDate);
        if(vatRegDaet > minDaet){
          this.clientForm.controls.vatRegistrationDate.setValue(
            selectedCompany?.vatregistrationDate
          );
        }
      }

      if(selectedCompany?.dateOfBirth){
        const dateOfBirth = new Date(selectedCompany?.dateOfBirth);
        if(dateOfBirth > minDaet){
          this.clientForm.controls.dateOfBirth.setValue(
            selectedCompany?.dateOfBirth
          );
        }
      }

      this.clientForm.controls.nationalInsuranceNo.setValue(
        selectedCompany?.nationalInsuranceNo
      );
      
      const vatSubmitType = this.myAdmincompanyList.find(
        (x) => x.companyName === event.option.value
      )?.vatsubmitTypeId;

      const matchedVatSubmitType = vatSubmitType
        ? this.vatSubmitTypeList.find((x) =>
            x.name?.toString().toLowerCase().trim() ===
            vatSubmitType?.toString().toLowerCase().trim()
          )
        : null;

      this.clientForm.controls.vatSubmitTypeId.setValue(matchedVatSubmitType?.id ?? null);
     

      this.clientForm.controls.payeRefNumber.setValue(
        selectedCompany?.payeRefNumber
      );

      this.clientForm.controls.accountOfficeRefNumber.setValue(
        selectedCompany?.accountOfficeRefNumber
      );
  
      this.addressDetailArray.controls[0]['controls'].address.setValue(
        selectedCompany?.address ? selectedCompany?.address : ""
      );
  
      this.addressDetailArray.controls[0]['controls'].city.setValue(
        selectedCompany?.city
      );

      const country = this.myAdmincompanyList.find(
        (x) => x.companyName === event.option.value
      )?.country;
  
      this.addressDetailArray.controls[0]['controls'].country.setValue( country?
        this.countryList.find(
          (x) => x.description.replace(/\s/g, '').toLowerCase() === country.replace(/\s/g, '').toLowerCase()
        )?.id ?? 206 : 206
      );

      this.addressDetailArray.controls[0]['controls'].county.setValue(
        selectedCompany?.county
      );
  
  
      this.addressDetailArray.controls[0]['controls'].postalCode.setValue(
        selectedCompany?.postCode
      );

      this.setContactForm(false,contactList);
    }

  }

  onCompanySearch(event: any): void {
    this.companySearchText = this.clientForm.controls.companyName.value;
    this.listParameters.pageNumber = 1;
    if(this.isFromMyadmin == 0){
      this.getMyAdminCompanyList(this.companySearchText,ClientType[this.clientTypeId]);
    }
    else{
      this.getCompanyList(this.companySearchText);
    }
  }

  contactDetailsReset(): void {
    this.formContactDetail = new FormGroup({
      contactDetailArray: new UntypedFormArray([]),
    });
    this.contactDetailArray = this.formContactDetail.get(
      'contactDetailArray'
    ) as UntypedFormArray;

    this.addNewRow();
  }

  addNewRow(): void {
    for (let i = 0; i < 1; i++) {
      this.createRow();
    }
  }
  createItem(): FormGroup {
    return this.formBuilder.group({
      id: new FormControl(Guid.EMPTY as unknown as Guid),
      title: new FormControl<string | null>('Mr', Validators.required),
      name: new FormControl<string | null>(''),
      email: new FormControl<string | null>(''),
      phone: new FormControl(''),
      isPrimary: new FormControl<boolean | null>(false, Validators.required),
      contactId: new FormControl<number | null>(0, Validators.required),
    });
  }

  onDeleteContactDetail(index: number, element: any): void {
    if (element && element.controls.id.value > 0) {
      const id = element.controls.id.value;
      this.contactDetailIds.push(id);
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
      // this.contactDetailArray.controls[index]['controls'].phone.setValidators([
      //   Validators.required,
      // ]);
      this.contactDetailArray.controls[index][
        'controls'
      ].phone.clearValidators();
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

  onCompanySelected(clientTypeId): void {
      this.isIndividualSelected = +clientTypeId === ClientType.Individual;
      this.clientForm.controls.companyName.setValidators(Validators.required);
      this.clientForm.controls.fullName.setValidators([]);
      this.clientForm.controls.fullName.clearValidators();
    this.clientForm.controls.companyName.updateValueAndValidity();
    this.clientForm.controls.fullName.updateValueAndValidity();
  }

  onIndividualSelected(): void {}

  //#region FILE UPLOAD
  onFileSelected(event: any): void {
    if (!event.target.files || !event.target.files.length) {
      return;
    }

    if (
      event.target.files[0].type === 'image/jpeg' ||
      event.target.files[0].type === 'image/png' ||
      event.target.files[0].type === 'image/jpg'
    ) {
      if (event.target.files[0].size / 1024 / 1024 < 5) {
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
    } else {
      this.notifier.error(
        NotificationHeader.error,
        NotificationTextMessage.fileJpgPng
      );
    }
  }

  saveFile(file: File): void {
    this.fileList = [];
    this.fileList.push(file);

    this.fileUploadRequestModel = {
      userId: this.globalComponent.getLoggedInUserId(),
      file: this.fileList,
      attachmentType: AttachmentType.Client,
    };

    this.store
      .dispatch(new FileUpload(this.fileUploadRequestModel))
      .pipe(
        tap((data) => {
          this.clientForm.controls.logo.setValue(
            data.common.fileUploadRequestModel[0].fileUrl
          );
          this.url = data.common.fileUploadRequestModel[0].fileUrl;
        })
      )
      .subscribe();
  }

  get accept(): string {
    return this.acceptedFileTypes?.join(', ') ?? '';
  }

  onDeletePhoto(): void {
    this.isImageSelected = false;
    this.clientForm.markAsDirty();
    this.fileUpload.nativeElement.value = '';
    this.url = '';
    this.clientForm.controls.logo.setValue('');
  }

  //#endregion

  onScroll() {
    let isLastPage: boolean | undefined = false;

    if (isLastPage === false) {
      const pageIndex = this.listParameters.pageNumber + 1;
      this.pageChanged(pageIndex);
    }
  }

  pageChanged(pageIndex: number): void {
    this.listParameters.pageNumber = pageIndex;

    if (this.listParameters.pageNumber <= 100) {
      this.getCompanyList('');
    }
  }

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
    this.addressDetailArray = this.formAddressDetail.get(
      'addressDetailArray'
    ) as UntypedFormArray;

    if (data && data.length > 0) {
      data.forEach((item, i) => {
        this.addressDetailArray.push(this.buildAddressForm(item, i));
      });
    } else {
      this.addressDetailArray.push(this.createAddressItem());
    }

    this.setAddressDataSource(this.addressDetailArray);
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

  getClientTypes(): void {
    this.store
      .dispatch(new GetClientTypes())
      .pipe(
        tap(() => {
          this.clientTypeList = this.store.selectSnapshot(
            SettingsState.getClientTypes
          );
          if (this.clientTypeList.length > 0) {
            this.clientTypeId = this.clientTypeList[0].id.toString();
          }
        })
      )
      .subscribe();
  }

  getVatScheme(): void {
    this.store
      .dispatch(new GetVatScheme())
      .pipe(
        tap(() => {
          this.vatSchemeList = this.store.selectSnapshot(
            SettingsState.getVatSchemes
          );
        })
      )
      .subscribe();
  }

  getVatSubmitType(): void {
    this.store
      .dispatch(new GetVatSubmitType())
      .pipe(
        tap(() => {
          this.vatSubmitTypeList = this.store.selectSnapshot(
            SettingsState.getVatSubmitTypes
          );
        })
      )
      .subscribe();
  }

  isPrimarySelected(index): boolean {
    return this.primaryContact.id === index;
  }

  valueChange(selectedId, event): void {
    if (!event.checked) {
      event.source.checked = true;
    }
    this.clientForm.markAsDirty();
    this.clientTypeId = selectedId;
    this.getMyAdminCompanyList(this.companySearchText,ClientType[selectedId])
    this.onCompanySelected(selectedId);
  }

  onPaste(e) {
    e.preventDefault();
    return false;
  }

  checkDuplicateExist(element): void {
    this.isDuplicateClient = false;
    const requestModel: DuplicateExistModel = {
      entityName: this.clientForm.controls.clientCode.value ?? '',
      moduleId: this.moduleId,
      entityId:
        this.clientId === this.commonService.defaultGuidValue
          ? this.commonService.defaultGuidValue
          : this.clientId,
      checkBy: CheckDuplicateBy.Code,
    };
    this.store.dispatch(new IsDuplicateExist(requestModel)).subscribe((res) => {
      this.isDuplicateClient = res.setting.isDuplicateExist;
      if (res.setting.isDuplicateExist) {
        this.commonService.onFailure(NotificationTextMessage.clientExist);
      }
    });
  }

  bindMonthList(): void {
    this.monthList = Array.from({ length: 12 }, (e, i) => {
      return new Date(0, i + 1, 0).toLocaleDateString('en', {
        month: 'long',
      });
    });
  }

  bindDayList(): void {
    for (let i = 1; i <= 31; i++) {
      const obj = {
        value: i,
        lable: i,
      };
      this.dayList.push(obj);
    }
  }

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

  getSettingsData(): void {
    this.store
      .dispatch(new GetSettingsData())
      .pipe(
        tap(() => {
          this.businessName = this.store.selectSnapshot(
            SettingsState.getSettingData
          ).fullName!;

          this.clientForm.controls.assignAsDirector.setValue(this.businessName);
        })
      )
      .subscribe();
  }

  onPhoneInput(event: Event) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9\+\-\(\)\s]/g, '');
  }
}
