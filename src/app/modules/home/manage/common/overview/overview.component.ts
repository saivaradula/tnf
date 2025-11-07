import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { EntityTypes, Modules } from '@app/core/enums';
import {
  ActivityTask,
  GlobalComponent,
  JobUpdatesParameters,
} from '@app/core/models';
import { CommonService } from '@app/core/services';
import {
  GetClientOverview,
  GetJobUpdates,
  GetTaskOverview,
} from '@app/core/store';
import { Store } from '@ngxs/store';
import { Buffer } from 'buffer';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';
@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss'],
})
export class OverviewComponent implements OnInit {
  modules = Modules;
  @Input() clientId: Guid;
  @Input() taskId: Guid;
  @Input()
  moduleId: number;

  mostlyPaidHeadingText = '';
  moduleName = '';
  activityList: any = [];
  message = '';
  jobUpdatesParameters: JobUpdatesParameters;
  activities: Array<ActivityTask>;
  selectedModule = 0;
  hasAttachments = false;
  attachment: any[];
  subscriptionRouting: Subscription;
  id = Guid.EMPTY as unknown as Guid;
  monthList: string[] = [];
  monthOfYear = +new Date().getMonth() + 1;
  entityTypes = EntityTypes;
  overview: any;
  pageSize: number = 10;
  @Input()
  triggerMonthChange: any;

  triggerReload: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  triggerWorkingChartData: BehaviorSubject<any> = new BehaviorSubject<any>({
    series: [],
    labels: [],
  });

  triggerTaskChartData: BehaviorSubject<any> = new BehaviorSubject<any>({
    series: [],
    categories: [],
  });
  isLastPage: boolean = false;
  constructor(
    public globalComponent: GlobalComponent,
    private store: Store,
    public datePipe: DatePipe,
    public commonService: CommonService,
    private _Activatedroute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.subscriptionRouting = this._Activatedroute.paramMap.subscribe(
      (params) => {
        if (params.keys.length > 0) {
          this.id = Buffer.from(
            params.get('id')!,
            'base64'
          ).toString() as unknown as Guid;
        } else {
          this.id = Guid.EMPTY as unknown as Guid;
        }
      }
    );
    this.triggerMonthChange.subscribe((res) => {
      this.monthOfYear = res;
      setTimeout(() => {
        this.getUpdates();
      }, 500);
    });

    switch (this.moduleId) {
      case Modules.Clients:
        this.mostlyPaidHeadingText = 'Top 5 Tasks Paid by this Client';
        this.moduleName = 'Client';
        break;
      case Modules.Tasks:
        this.mostlyPaidHeadingText = 'Top 5 Clients Paid to this Task';
        this.moduleName = 'Task';
        break;
      default:
        break;
    }
    this.isLastPage = false;
  }

  getTaskOverview(): void {
    this.store
      .dispatch(new GetTaskOverview(this.id, this.monthOfYear))
      .pipe()
      .subscribe((res) => {
        this.overview = res.task.taskOverview;
        if (this.overview) {
          this.triggerWorkingChartData.next(this.overview.users);
          this.triggerTaskChartData.next(this.overview.clients);
        } else {
          this.triggerWorkingChartData.next({ series: [], labels: [] });
          this.triggerTaskChartData.next({ series: [], categories: [] });
        }
      });
  }

  getClientOverview(): void {
    this.store
      .dispatch(new GetClientOverview(this.id, this.monthOfYear))
      .pipe()
      .subscribe((res) => {
        this.overview = res.client.clientOverview;
        if (this.overview) {
          this.triggerWorkingChartData.next(this.overview.users);
          this.triggerTaskChartData.next(this.overview.tasks);
        } else {
          this.triggerWorkingChartData.next({ series: [], labels: [] });
          this.triggerTaskChartData.next({ series: [], categories: [] });
        }
      });
  }

  getUpdates(): void {
    this.activityList = [];
    // this.getJobUpdates(this.pageSize);
    this.triggerReload.next(this.monthOfYear);
    switch (this.moduleId) {
      case Modules.Clients:
        this.getClientOverview();
        break;
      case Modules.Tasks:
        this.getTaskOverview();
        break;
    }
  }

  onScorll(event): void {
    if (this.isLastPage === false) {
      if (
        event.target.offsetHeight + event.target.scrollTop >=
        event.target.scrollHeight
      ) {
        const pageSize = this.pageSize + 10;
        this.getJobUpdates(pageSize);
      }
    }
  }

  getJobUpdates(pageSize: number): void {
    this.jobUpdatesParameters = {
      clientId:
        this.moduleId === Modules.Clients
          ? this.id
          : (Guid.EMPTY as unknown as Guid),
      taskId:
        this.moduleId === Modules.Tasks
          ? this.id
          : (Guid.EMPTY as unknown as Guid),
      monthNumber: this.monthOfYear,
      pageNumber: 1,
      pageSize: pageSize,
    };

    this.store
      .dispatch(new GetJobUpdates(this.jobUpdatesParameters))
      .pipe(
        tap((res) => {
          this.createMessage(res.activity.jobUpdateList[0].activityModels);

          if (
            this.activityList.length ===
            res.activity.jobUpdateList[0].totalCount
          ) {
            this.isLastPage = true;
          }
        })
      )
      .subscribe();
  }

  onDownloadAttachmemt(url): void {
    const params = {
      fileUrl: url,
    };

    this.commonService.downloadFile(params).subscribe();
  }

  createMessage(val: any): void {
    this.activityList = [];
    this.activities = val;
    if (this.activities) {
      this.activities.forEach((items) => {
        this.message = ' ';
        const moduleName = this.getEmunKeyByValue(items.moduleId, Modules);
        const emailId = items.entities[0].toEmail
          ?.map((x) => x)
          .join(',')
          .slice(0, -1);

        const name = items.entities?.map((x) => x.name).join(',');
        switch (items.entityTypeId) {
          case EntityTypes.ExportedPDF:
            this.message += 'Exported the ';
            this.message += moduleName + ' on PDF';
            break;
          case EntityTypes.ExportedEXCEL:
            this.message += 'Exported the ';
            this.message += moduleName + ' on Excel';
            break;
          case EntityTypes.ExportedCSV:
            this.message += 'Exported the ';
            this.message += moduleName + ' on CSV';
            break;
          case EntityTypes.NoteCreated:
            this.message +=
              'added a new notes as' +
              ' <strong>"' +
              items.entities[0].note +
              '"</strong> on ' +
              moduleName +
              ' ';
            break;
          case EntityTypes.Recorded:
            this.message +=
              ' Recorded payment invoice <strong>' +
              items.entities[0].name +
              '</strong> for <strong>' +
              items.entities[0].amount +
              '</strong> GBP via <strong>' +
              items.entities[0].paymentMethodName +
              '</strong>';
            break;
          case EntityTypes.RecieptSent:
            this.message +=
              ' Sent receipt to <strong>" ' +
              emailId +
              '"</strong> for the payment of ' +
              items.entities[0].amount +
              'GBP on the' +
              moduleName +
              ' ';
            break;
          case EntityTypes.Sent:
            this.message +=
              ' Sent Invoice <a class="link fw-bold">' +
              items.entities[0].name +
              '</a> to ' +
              emailId +
              ' via <strong>' +
              items.entities[0].providerType +
              '</strong>';
            break;
          case EntityTypes.DeleteAll:
            this.message +=
              ' Deleted all the payments and reminders that are made on the ' +
              moduleName +
              ' ';
            break;
          case EntityTypes.Status:
            this.message +=
              ' Updated ' +
              moduleName +
              '  <strong>' +
              name +
              '</strong> status from <strong>' +
              items.entities[0].previousStatus +
              '</strong>  to  <strong>' +
              items.entities[0].newStatus +
              '</strong>';
            break;
          case EntityTypes.Recurring:
            this.message +=
              'Created a recurring ' +
              moduleName +
              ' with schedule ' +
              items.entities[0].customMessage +
              ' ';
            break;

          case EntityTypes.Created:
            this.message +=
              this.getEmunKeyByValue(items.entityTypeId, EntityTypes) +
              ' ' +
              moduleName +
              '  <strong>' +
              items.entities[0].code +
              ' </strong>';
            break;

          case EntityTypes.Updated:
            this.message +=
              this.getEmunKeyByValue(items.entityTypeId, EntityTypes) +
              ' ' +
              moduleName +
              ' <strong>' +
              items.entities[0].code +
              ' </strong>';
            break;

          case EntityTypes.Comment:
            this.message +=
              'added comment' +
              ' <strong>"' +
              items.entities[0].note +
              '"</strong> on <strong>' +
              items.entities[0].code +
              ' </strong>';
            break;

          default:
            this.message +=
              this.getEmunKeyByValue(items.entityTypeId, EntityTypes) +
              ' ' +
              moduleName +
              ' ';
            break;
        }

        items.entities.forEach((entity) => {
          this.attachment = entity.attachments;
          this.hasAttachments = entity.hasAttachment ?? false;
        });

        const obj = {
          id: items.entities[0].id,
          createdByName: items.createdByName,
          createdByPhoto: items.createdByPhoto,
          name: items.entities[0].name,
          message: this.message,
          entityTypeId: items.entityTypeId,
          activityDate: items.activityDate,
          hasAttachment: this.hasAttachments,
          attachments: this.attachment,
        };
        this.activityList.push(obj);
      });
    }
  }

  getEmunKeyByValue(value: number, enumName: any): string {
    const indexOfS = Object.values(enumName).indexOf(
      value as unknown as InstanceType<typeof enumName>
    );
    const key = Object.keys(enumName)[indexOfS];

    return key;
  }
}
