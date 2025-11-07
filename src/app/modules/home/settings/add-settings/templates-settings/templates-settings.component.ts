import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';
import { MatAccordion } from '@angular/material/expansion';
import { Modules, NotificationTextMessage } from '@app/core/enums';
import { EmailTemplateModel, TemplateDetail } from '@app/core/models';
import { CommonService } from '@app/core/services';
import {
  GetSettingsData,
  GetSettingsTemplateData,
  SettingsState,
  UpdateSettingsTemplate,
} from '@app/core/store';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { Store } from '@ngxs/store';
import { NgxSpinnerService } from 'ngx-spinner';
import { Observable, Subject } from 'rxjs';
import { tap } from 'rxjs/operators';

@Component({
  selector: 'app-templates-settings',
  templateUrl: './templates-settings.component.html',
  styleUrls: ['./templates-settings.component.scss'],
})
export class TemplatesSettingsComponent implements OnInit {
  editorConfig: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '200',
    minHeight: '0',
    maxHeight: 'auto',
    width: 'auto',
    minWidth: '0',
    translate: 'yes',
    enableToolbar: true,
    showToolbar: true,
    placeholder: 'Enter text here...',
    defaultParagraphSeparator: '',
    sanitize: true,
    toolbarPosition: 'bottom',
    toolbarHiddenButtons: [
      [
        'undo',
        'redo',
        'backgroundColor',
        'strikeThrough',
        'subscript',
        'customClasses',
        'insertHorizontalRule',
        'superscript',
        'removeFormat',
        'toggleEditorMode',
        'heading',
        'link',
        'unlink',
        'insertImage',
        'insertVideo',
        'fonts',
      ],
    ],
  };
  configForTemplates: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '200',
    minHeight: '0',
    maxHeight: 'auto',
    width: 'auto',
    minWidth: '0',
    translate: 'yes',
    enableToolbar: false,
    showToolbar: false,
    defaultParagraphSeparator: '',
    sanitize: true,
    toolbarPosition: undefined,
    toolbarHiddenButtons: [
      [
        'undo',
        'redo',
        'backgroundColor',
        'strikeThrough',
        'subscript',
        'customClasses',
        'insertHorizontalRule',
        'superscript',
        'removeFormat',
        'toggleEditorMode',
        'heading',
        'link',
        'unlink',
        'insertImage',
        'insertVideo',
        'fonts',
      ],
    ],
  };

  formSignature: FormGroup;
  emailTemplate: Array<EmailTemplateModel> = [];
  sendTemplateData: Array<EmailTemplateModel> = [];
  templateDetails: Array<TemplateDetail> = [];
  suggestedLabel: Array<any>;

  showSignature = false;
  isExpandAll = false;
  moduleId = Modules.Setting;

  @ViewChild(MatAccordion) accordion: MatAccordion;

  @Input()
  triggerLoadTemplateData: Observable<any>;

  @Input()
  triggerOnSaveTemplate: Observable<any>;

  triggerGetTextFieldData: Subject<any> = new Subject<any>();

  @Output()
  readonly triggerSaveAndNext = new EventEmitter<any>();
  isDirty: boolean = false;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private store: Store,
    private commonService: CommonService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.setForm();
    this.getTemplates();
    this.getSettingData();
  }

  isTemplateDirty(event): void {
    this.isDirty = event;
  }

  onCancel(): void {
    this.ngOnInit();
  }

  getSettingData(): void {
    this.store.dispatch(new GetSettingsData()).subscribe((x) => {
      let data = this.store.selectSnapshot(SettingsState.getSettingData);
      setTimeout(() => {
        this.accordion.openAll();
        this.isExpandAll = false;
      }, 500);
      this.getTemplates();

      if (data !== null || data !== undefined) {
        this.editTemplateSettings(data);
      }
    });
  }

  setForm(): void {
    this.formSignature = this.formBuilder.group({
      signatureAddress: new FormControl<string | null>(''),
    });
  }

  editTemplateSettings(data: any): void {
    this.formSignature.patchValue({
      signatureAddress: [data.emailSignature ?? null],
    });
  }

  addSuggestedLabel(suggestedLabels: any): void {
    this.suggestedLabel = Object.entries(suggestedLabels).map(([k, v]) => v);
  }

  getTemplates(): void {
    this.spinner.show();
    this.store
      .dispatch(new GetSettingsTemplateData())
      .pipe(
        tap((res) => {
          this.emailTemplate = this.store.selectSnapshot(
            SettingsState.getSettingsEmailTemplates
          );
          this.showSignature = true;

          if (this.emailTemplate.length > 0) {
            this.addSuggestedLabel(
              this.emailTemplate[0].templateDetails[0].suggestedLabels
            );
          }
        })
      )
      .subscribe();
  }

  onSave(isExits: boolean): void {
    this.store
      .dispatch(new UpdateSettingsTemplate(this.emailTemplate))
      .subscribe((res: any) => {
        if (res) {
          this.commonService.onSuccess(NotificationTextMessage.successMessage);
        } else {
          this.commonService.onFailure(NotificationTextMessage.errorMessage);
        }

        if (isExits) {
          this.commonService.onListRouting(this.moduleId);
        }
      });
  }

  toggleAccordion(): void {
    this.isExpandAll = !this.isExpandAll;
  }
}
