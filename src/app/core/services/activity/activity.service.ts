import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ActivityLogModel,
  AuthorisedMenuModel,
} from 'src/app/core/models/activity';

import { environment } from 'src/environments/environment';
import { ActivityTaskParameters, JobUpdatesParameters } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class ActivityService {
  constructor(private http: HttpClient) {}

  getAuthorizedMenus(): Observable<Array<AuthorisedMenuModel>> {
    return this.http.get<Array<AuthorisedMenuModel>>(
      `${environment.apiVersionUrl}/Menu/getAuthorizedMenus`
    );
  }

  getActivityList(
    queryParams: ActivityTaskParameters
  ): Observable<Array<ActivityLogModel>> {
    return this.http.get<Array<ActivityLogModel>>(
      `${environment.apiVersionUrl}/ActivityLog/getActivityLog?moduleId=${queryParams.moduleId}&search=${queryParams.search}&entityId=${queryParams.entityId}&startDate=${queryParams.startDate}&endDate=${queryParams.endDate}&dateFilter=${queryParams.dateFilter}&pageNumber=${queryParams.pageNumber}&pageSize=${queryParams.pageSize}`
    );
  }

  getJobUpdates(
    queryParams: JobUpdatesParameters
  ): Observable<Array<ActivityLogModel>> {
    return this.http.get<Array<ActivityLogModel>>(
      `${environment.apiVersionUrl}/ActivityLog/getJobUpdatesByParentId?pageNumber=${queryParams.pageNumber}&pageSize=${queryParams.pageSize}&monthNumber=${queryParams.monthNumber}&clientId=${queryParams.clientId}&taskId=${queryParams.taskId}`
    );
  }
}
