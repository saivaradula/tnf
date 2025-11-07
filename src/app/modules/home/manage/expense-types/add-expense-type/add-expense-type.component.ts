import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  UntypedFormBuilder,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import {
  CommonNotificationText,
  ModuleName,
  Modules,
  NotificationTextMessage,
  RoutingPath,
} from '@app/core/enums';
import { ExpenseType, NameExistModel } from '@app/core/models';
import { CommonService } from '@app/core/services';
import {
  AddClosePopupComponent,
  CustomLoaderComponent,
} from '@app/core/shared/components';
import {
  ExpenseTypeState,
  GetExpenseTypeData,
  SaveExpenseType,
  SetDefaultExpenseTypeId,
  SettingsState,
} from '@app/core/store';
import { Select, Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
@Component({
  selector: 'app-add-expense-type',
  templateUrl: './add-expense-type.component.html',
  styleUrls: ['./add-expense-type.component.scss'],
})
export class AddExpenseTypeComponent implements OnInit, OnDestroy {
  typeForm: FormGroup;
  expenseTypeData: ExpenseType;
  moduleName = ModuleName.ExpenseType;
  moduleId = Modules.ExpenseType;
  subscriptionRouting: Subscription;

  @Output()
  readonly reloadSideList = new EventEmitter<any>();

  @Select(SettingsState.getSelectedMenuPermission)
  isViewPermission$: Observable<any>;

  isAddMode = true;
  isFormSubmitted = false;
  isShowSideListAction = false;
  istoggleSideList = true;
  isShowLoader = false;
  isTaskExists: boolean = false;
  nameExist: NameExistModel;

  loader = new CustomLoaderComponent();

  defaultUniversalId = Guid.EMPTY as unknown as Guid;
  expensesTypeId = this.defaultUniversalId;
  headerText = '';
  commonNotificationText = CommonNotificationText;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private store: Store,
    private _Activatedroute: ActivatedRoute,
    public commonService: CommonService,
    private spinner: NgxSpinnerService,
    public dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.setForm();

    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        this.isFormSubmitted = false;
        if (params.keys.length > 0) {
          this.expensesTypeId = Buffer.from(
            params.get('id')!,
            'base64'
          ).toString() as unknown as Guid;
          this.editExpensesType();
        } else {
          this.expensesTypeId = this.defaultUniversalId;
          this.isAddMode = true;
          this.setForm();
          this.headerText = 'Add New Expense Type';
        }
      }
    );
  }

  editExpensesType(): void {
    this.isAddMode = false;

    this.store
      .dispatch(new GetExpenseTypeData(this.expensesTypeId))
      .pipe(
        tap(() => {
          const res = this.store.selectSnapshot(
            ExpenseTypeState.getExpenseTypeData
          );
          this.headerText = `${res?.name} (${res?.expenseTypeCode})`;

          this.typeForm.patchValue({
            name: res?.name ?? null,
            hasUnitPrice: res?.hasUnitPrice ?? false,
          });
        })
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.subscriptionRouting.unsubscribe();
  }

  setForm(): void {
    this.typeForm = this.formBuilder.group({
      name: new FormControl<string | null>('', Validators.required),
      hasUnitPrice: new FormControl<boolean>(false),
    });
  }

  dataSubmit(): boolean {
    this.spinner.show();
    try {
      this.expenseTypeData = {
        universalId: this.expensesTypeId,
        name: this.typeForm.controls.name.value,
        hasUnitPrice: !!this.typeForm.controls.hasUnitPrice.value
          ? this.typeForm.controls.hasUnitPrice.value
          : false,
      };
    } catch (error) {
      this.spinner.hide();
      this.commonService.onFailure(NotificationTextMessage.errorMessage);
      return false;
    }

    return true;
  }

  onSave(isExit: boolean): void {
    if (this.typeForm.invalid) {
      this.commonService.addValidation(this.typeForm);
      this.commonService.onFailure(NotificationTextMessage.validationMessage);
    } else {
      if (this.dataSubmit()) {
        this.store
          .dispatch(new SaveExpenseType(this.expenseTypeData))
          .pipe()
          .subscribe(
            (res) => {
              if (res.expenseType.isSuccess) {
                this.expensesTypeId = res.expenseType.expenseTypeId;
                this.onSuccesResponse(isExit);
              } else {
                this.commonService.onFailure(res.expenseType.statusMessage);
              }
            },
            (err) => {
              this.commonService.onFailure(err.message);
            }
          );
      }
    }
  }

  onSuccesResponse(isExit): void {
    if (!isExit) {
      this.setHighlightData(isExit);
      this.onCancel(true);
      this.commonService.onEditRouting(this.moduleId, this.expensesTypeId);
      this.reloadSideList.emit();
    } else {
      this.ngOnInit();
      this.setHighlightData(isExit);
      this.onCancel(false);
      this.commonService.onListRouting(this.moduleId);
    }
    this.commonService.onSuccess(NotificationTextMessage.successMessage);
  }

  onCancel(isCancelClick: boolean): void {
    this.expensesTypeId =
      this.store.selectSnapshot(ExpenseTypeState.getExpenseTypeId) ??
      this.defaultUniversalId;
    if (
      isCancelClick &&
      this.expensesTypeId !== (Guid.EMPTY as unknown as Guid)
    ) {
      this.editExpensesType();
    } else {
      this.expensesTypeId = Guid.EMPTY as unknown as Guid;
      this.store.dispatch(SetDefaultExpenseTypeId);
      this.ngOnInit();
    }
  }

  // tslint:disable-next-line: typedef
  get getFormControls() {
    return this.typeForm.controls;
  }

  showSideListAction(val: boolean): void {
    this.isShowSideListAction = val;
  }

  toggleSideList(val: boolean): void {
    this.istoggleSideList = !this.istoggleSideList;
  }

  setHighlightData(isExit: boolean): void {
    this.commonService.setHighlightData(
      this.expensesTypeId,
      isExit,
      Modules.ExpenseType,
      RoutingPath.addExpenseType
    );
  }

  onCloseClick(): void {
    this.dialog.open(AddClosePopupComponent, {
      data: {
        moduleId: this.moduleId,
      },
    });
  }
}
