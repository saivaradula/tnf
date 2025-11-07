import { DatePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  UntypedFormBuilder,
  Validators,
} from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AttachmentType,
  ExpenseAction,
  ExpenseStatus,
  ModuleName,
  Modules,
  NotificationDetails,
  NotificationHeader,
  NotificationTextMessage,
  RoutingPath,
} from '@app/core/enums';
import {
  ExpenseSubmitData,
  ExpenseType,
  Expenses,
  FileUploadRequestModel,
  FileUploadResponseModel,
  GlobalComponent,
  SideListModel,
  UserModel,
} from '@app/core/models';
import {
  CommonService,
  HighlightRow,
  NotificationService,
} from '@app/core/services';
import {
  AddClosePopupComponent,
  CustomLoaderComponent,
} from '@app/core/shared/components';
import { ExpenseConfirmationComponent } from '@app/core/shared/components/common/expense-confirmation/expense-confirmation.component';
import {
  ExpenseState,
  FileUpload,
  GetAllClientList,
  GetAllExpenseType,
  GetAllTasks,
  GetAllUsers,
  GetExpensesById,
  GetFileAsByte,
  SaveExpense,
  UserState,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'DD-MMM-YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'YYYY',
  },
};

@Component({
  selector: 'app-add-expense',
  templateUrl: './add-expense.component.html',
  styleUrls: ['./add-expense.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS }],
})
export class AddExpenseComponent implements OnInit {
  expenseForm: FormGroup;
  expenseStatuses = ExpenseStatus;
  isAddMode = true;
  isFormSubmitted = false;
  istoggleSideList = true;
  isShowSideListAction = false;
  isImageSelected = false;
  isDirty = false;
  expenseData: Expenses;
  expenseDetails: ExpenseSubmitData[];
  userList: UserModel[];
  taskList: SideListModel[];
  expenseTypeList: ExpenseType[];
  clientList: SideListModel[];
  fileList: any[] = [];
  selectedFile: File;
  subscriptionRouting: Subscription;
  moduleName = ModuleName.Expenses;
  moduleId = Modules.Expenses;
  allUsers: Array<UserModel>;
  acceptedFileTypes = ['.jpg', '.jpeg', '.png'];

  @ViewChild('fileupload') fileUpload: ElementRef<HTMLInputElement>;
  fileUploadResponse: FileUploadResponseModel;
  fileUploadRequest: FileUploadRequestModel;

  @Output()
  readonly reloadSideList = new EventEmitter<any>();

  fileURL: any;
  hasUnitPrice: boolean;
  expenseNumber = '';
  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  expenseId = Guid.EMPTY as unknown as Guid;

  isAdmin = this.globalComponent.isAdmin();
  isOwner = this.globalComponent.isOwner();
  isRegularUser = this.globalComponent.isRegularUser();
  userId = this.globalComponent.getLoggedInUserId();

  expenseStatus?: number;
  highlightRow: HighlightRow;
  notifier: NotificationService;
  router: Router;
  store: Store;
  _Activatedroute: ActivatedRoute;
  isShowLoader = false;
  loader = new CustomLoaderComponent();
  headerText = '';
  file: any;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private globalComponent: GlobalComponent,
    public datepipe: DatePipe,
    public dialog: MatDialog,
    private injector: Injector,
    private commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {
    this.highlightRow = this.injector.get<HighlightRow>(HighlightRow);
    this.notifier = this.injector.get<NotificationService>(NotificationService);
    this.router = this.injector.get<Router>(Router);
    this.store = this.injector.get<Store>(Store);
    this._Activatedroute = this.injector.get<ActivatedRoute>(ActivatedRoute);
  }

  ngOnInit(): void {
    this.setForm();

    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        this.getExpenseTypes();
        this.getClients();
        this.getUsers();
        this.getTasks();
        if (params.keys.length > 0) {
          this.expenseId = Buffer.from(
            params.get('id')!,
            'base64'
          ).toString() as unknown as Guid;
          setTimeout(() => {
            this.editExpense();
          }, 500);
        } else {
          this.expenseId = this.defaultUniversalId;
          this.headerText = 'Add New Expense';
          this.fileURL = '';
          this.file = '';
          this.isImageSelected = false;
          this.setForm();
        }
      }
    );
  }

  ngOnDestroy(): void {
    this.subscriptionRouting.unsubscribe();
  }

  setForm(): void {
    this.expenseForm = this.formBuilder.group({
      expenseDate: new FormControl<Date | null>(
        new Date(),
        Validators.required
      ),
      task: new FormControl<number | null>(null),
      client: new FormControl<number | null>(null),
      user: new FormControl<number | null>(null, Validators.required),
      expenseType: new FormControl<number | null>(null, Validators.required),
      numberOfUnits: new FormControl<number | null>(1),
      unitPrice: new FormControl<string | null>(''),
      totalPrice: new FormControl<string | null>('', Validators.required),
      notes: new FormControl<string | null>(''),
      isBillable: new FormControl<boolean>(true),
      attachment: new FormControl<string | null>(''),
      users: new FormControl<number | null>({
        value: null,
        disabled: true,
      }),
    });

    if (this.isAdmin && !this.isOwner) {
      this.expenseForm.get('user')?.setValidators(Validators.required);
    } else {
      this.expenseForm.get('user')?.clearValidators();
    }

    this.expenseForm.controls['user'].updateValueAndValidity();
  }

  getExpenseTypes(): void {
    this.store
      .dispatch(new GetAllExpenseType())
      .pipe(
        tap((res) => {
          this.expenseTypeList = res.expenseType.expenseTypeList;
          this.expenseForm.controls.expenseType.setValue(
            this.expenseTypeList[0].universalId
          );
          this.onExpenseTypeSelectionChange(
            this.expenseTypeList[0].universalId
          );
        })
      )
      .subscribe();
  }

  getClients(): void {
    this.store
      .dispatch(new GetAllClientList())
      .pipe(
        tap((res) => {
          this.clientList = res.client.allClient;
          this.expenseForm.controls.client.setValue(
            this.clientList[0].universalId
          );
        })
      )
      .subscribe();
  }

  getTasks(): void {
    this.store
      .dispatch(new GetAllTasks())
      .pipe(
        tap((res) => {
          this.taskList = res.task.allTasks;
          this.expenseForm.controls.task.setValue(this.taskList[0].universalId);
        })
      )
      .subscribe();
  }

  getUsers(): void {
    this.store
      .dispatch(new GetAllUsers())
      .pipe(
        tap((res) => {
          this.userList = res.user.allUsers;
          this.expenseForm.controls.user.setValue(this.userList[0].universalId);

          if (this.isRegularUser) {
            this.expenseForm.controls.user.setValue(this.userId);
            this.expenseForm.controls.users.setValue(
              this.userList
                .filter((x) => x.universalId === this.userId)
                .map((x) => x.fullName)
            );
          }
        })
      )
      .subscribe();
  }

  editExpense(): void {
    this.store
      .dispatch(new GetExpensesById(this.expenseId))
      .subscribe((res) => {
        const data = res.expense.expenseData;
        this.headerText = `${data.expenseCode}`;

        this.expenseStatus = data?.status;
        this.expenseNumber = data?.expenseCode!;
        this.setReceiptFileUrl(data);

        this.patchExpenseFormData(data);

        if (data?.expenseTypeId != null) {
          this.hasUnitPrice = this.expenseTypeList?.find(
            (x) => x.universalId === data?.expenseTypeId
          )?.hasUnitPrice!;
        }
        this.file = data?.attachment;
        if (this.file) {
          this.isImageSelected = true;
        }
      });
  }

  patchExpenseFormData(data): void {
    this.allUsers = this.store.selectSnapshot(UserState.getAllUsers)!;
    let user;
    this.allUsers?.forEach((element) => {
      if (element.universalId == data?.userId) {
        this.userId = element.universalId!;
        user = element.universalId;
      }
    });
    this.expenseForm.patchValue({
      user: user ?? null,
      expenseType: data?.expenseTypeId ?? null,
      expenseDate: data?.expenseDate ?? null,
      task: data?.taskId ?? null,
      client: data?.clientId ?? null,
      numberOfUnits: data?.numberOfUnits ?? 1,
      unitPrice: data?.unitPrice ?? '',
      totalPrice: data?.totalPrice ?? '',
      notes: data?.notes ?? null,
      isBillable: data?.isBillable ?? false,
    });
  }

  setReceiptFileUrl(data): void {
    if (data.attachment) {
      this.store.dispatch(new GetFileAsByte(data?.attachment)).subscribe(
        (res) => {
          this.fileURL = res.common.fileByteUrl;
          this.isImageSelected = this.fileURL;
        },
        (error) => {
          this.fileURL = '';
          this.isImageSelected = this.fileURL;
        }
      );
    } else {
      this.fileURL = '';
      this.isImageSelected = this.fileURL;
    }
  }

  successMessage(): void {
    this.notifier.success(
      NotificationHeader.success,
      NotificationTextMessage.successMessage
    );
  }

  errorMessage(): void {
    this.notifier.error(
      NotificationHeader.error,
      NotificationTextMessage.errorMessage
    );
  }

  getParams(): boolean {
    this.spinner.show();
    try {
      this.expenseData = {
        universalId: this.expenseId,
        expenseDate: this.datepipe
          .transform(this.expenseForm.controls.expenseDate.value, 'yyyy-MM-dd')
          ?.toString(),
        userId: this.expenseForm.controls.user.value,
        clientId: this.expenseForm.controls.client.value,
        taskId: this.expenseForm.controls.task.value,
        expenseTypeId: this.expenseForm.controls.expenseType.value,
        notes: this.expenseForm.controls.notes.value,
        isBillable: this.expenseForm.controls.isBillable.value,
        attachment: this.expenseForm.controls.attachment.value
          ? this.expenseForm.controls.attachment.value
          : this.file,

        numberOfUnits: this.hasUnitPrice
          ? +this.expenseForm.controls.numberOfUnits.value
          : 1,
        unitPrice: this.hasUnitPrice
          ? +this.expenseForm.controls.unitPrice.value
          : 0.0,
        totalPrice: this.expenseForm.controls.totalPrice.value,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }

    return true;
  }

  onSave(event: any): void {
    if (this.expenseForm.invalid) {
      this.commonService.addValidation(this.expenseForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (this.getParams()) {
        this.store
          .dispatch(new SaveExpense(this.expenseData))
          .pipe()
          .subscribe(
            (res) => {
              if (res.expense.isDataSaved) {
                this.setHighlightData(event.isExit);
                this.expenseId =
                  this.store.selectSnapshot(ExpenseState.getExpenseId) ??
                  this.defaultUniversalId;
                this.onSaveAndExit(event);
              } else {
                this.commonService.onFailure(
                  NotificationTextMessage.errorMessage
                );
              }
            },
            (err) => {
              this.commonService.onFailure(err.message);
            }
          );
      }
    }
  }

  onSaveAndExit(event) {
    if (!event.isExit) {
      if (!event.isSaveAndSubmit) {
        this.onCancel(true);
      }
      this.reloadSideList.emit();
    } else {
      this.onCancel(false);
      this.commonService.onListRouting(this.moduleId);
    }

    if (event.isSaveAndSubmit) {
      this.dataSubmit();

      this.submitExpense(event.isExit);
    }
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
  }

  dataSubmit(): void {
    this.expenseDetails = [];
    const expenseIds: Guid[] = [];

    expenseIds.push(this.expenseId);

    this.expenseDetails.push({
      startDate: this.datepipe
        .transform(this.expenseForm.controls.expenseDate.value, 'yyyy-MM-dd')
        ?.toString()!,
      endDate: this.datepipe
        .transform(this.expenseForm.controls.expenseDate.value, 'yyyy-MM-dd')
        ?.toString()!,
      expenseIds: expenseIds,
    });
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }

  removeFile(index: any): void {
    this.fileUploadResponse[0].fileUrl = '';
    this.fileList.splice(index, 1);
  }

  onFileSelected(event: any): void {
    if (!event.target.files || !event.target.files.length) {
      return;
    }

    this.selectedFile = event.target.files[0];
    if (
      event.target.files[0].type === 'image/jpeg' ||
      event.target.files[0].type === 'image/png' ||
      event.target.files[0].type === 'image/jpg'
    ) {
      if (this.selectedFile.size / 1024 / 1024 < 5) {
        this.isImageSelected = true;
        this.saveFile(event.target.files[0]);

        const reader = new FileReader();
        reader.readAsDataURL(event.target.files[0]);
        reader.onload = (event) => {
          this.fileURL = reader.result;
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

  saveFile(file: File[]): void {
    this.fileList = [];
    this.fileList.push(file);

    this.fileUploadRequest = {
      userId: this.globalComponent.getLoggedInUserId(),
      file: this.fileList,
      attachmentType: AttachmentType.Expense,
    };

    this.store
      .dispatch(new FileUpload(this.fileUploadRequest))
      .pipe(
        tap((data) => {
          this.fileUploadResponse = data.common.fileUploadRequestModel[0];
          this.expenseForm.controls.attachment.setValue(
            data.common.fileUploadRequestModel[0].fileUrl
          );
          this.fileURL = data.common.fileUploadRequestModel[0].fileUrl;
        })
      )
      .subscribe();
  }

  get getFormControls(): any {
    return this.expenseForm.controls;
  }

  get accept(): string {
    return this.acceptedFileTypes?.join(', ') ?? '';
  }

  onDeletePhoto(): void {
    this.isImageSelected = false;
    this.isDirty = true;
    this.fileUpload.nativeElement.value = '';
    this.expenseForm.markAsDirty();
    this.fileURL = '';
    this.file = '';
    this.expenseForm.controls.attachment.setValue('');
  }

  onCancel(isCancelClick: boolean): void {
    if (isCancelClick && this.expenseId !== (Guid.EMPTY as unknown as Guid)) {
      this.commonService.onEditRouting(this.moduleId, this.expenseId);
      this.editExpense();
    } else {
      this.expenseId = Guid.EMPTY as unknown as Guid;
      this.ngOnInit();
    }
  }

  onExpenseTypeSelectionChange(val: any): void {
    this.hasUnitPrice = this.expenseTypeList.find(
      (x) => x.universalId === val
    )?.hasUnitPrice!;
    this.expenseForm.controls.numberOfUnits.setValue(1);
    this.expenseForm.controls.unitPrice.setValue('');
    this.expenseForm.controls.totalPrice.setValue('');
    if (this.hasUnitPrice) {
      this.expenseForm.controls.numberOfUnits.setValidators(
        Validators.required
      );
      this.expenseForm.controls.unitPrice.setValidators(Validators.required);
    } else {
      this.expenseForm.controls.numberOfUnits.clearValidators();
      this.expenseForm.controls.unitPrice.clearValidators();
    }
    this.expenseForm.controls.numberOfUnits.updateValueAndValidity();
    this.expenseForm.controls.unitPrice.updateValueAndValidity();
  }

  onKeyUp(): void {
    const numberOfUnits = this.expenseForm.controls.numberOfUnits.value;
    const unitPrice = this.expenseForm.controls.unitPrice.value;

    const totalPrice = numberOfUnits * unitPrice;
    this.expenseForm.controls.totalPrice.setValue(totalPrice);
  }

  showSideListAction(val: boolean): void {
    this.isShowSideListAction = val;
  }

  toggleSideList(val: boolean): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  setHighlightData(isExit: boolean): void {
    this.commonService.setHighlightData(
      this.expenseId,
      isExit,
      Modules.Expenses,
      RoutingPath.addExpense
    );
  }

  submitExpense(isExit): void {
    if (this.expenseDetails.length > 0) {
      this.dialog
        .open(ExpenseConfirmationComponent, {
          data: {
            expenseData: this.expenseDetails,
            expenseStatus: ExpenseStatus.Unsubmitted,
            expenseAction: ExpenseAction.Submitted,
            moduleId: this.moduleId,
            headerText: NotificationHeader.submitExpenseConfirmation,
            totalNumberOfRecordSelected:
              this.expenseDetails[0].expenseIds.length,
            detailText: NotificationDetails.submitExpenseDetailText,
          },
        })
        .afterClosed()
        .subscribe((result) => {
          if (result) {
            this.setHighlightData(isExit);
            this.commonService.onListRouting(this.moduleId);
          } else {
            this.onCancel(true);
            this.reloadSideList.emit();
          }
        });
    }
  }
}
