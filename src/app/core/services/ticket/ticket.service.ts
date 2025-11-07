import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { FreshDeskTicketModel } from '@app/core/models/ticket';
import { environment } from '@environments/environment';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private readonly apiUrl = `${environment.apiVersionUrl}/`;
  private readonly routeBase = 'CommunicationFramwork';

  constructor(private http: HttpClient) {}

  getAllAccountantsSupportTickets(externalUserGUID: Guid): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}${this.routeBase}/getTickets/${externalUserGUID}`
    );
  }

  saveAccountantSupportTicket(
    freshDeskTicketModel: FreshDeskTicketModel
  ): Observable<any> {
    const formData = new FormData();
    formData.append('name', freshDeskTicketModel.name);
    formData.append('emailId', freshDeskTicketModel.emailId);
    formData.append('phoneNumber', freshDeskTicketModel.phoneNumber);
    formData.append('clientName', freshDeskTicketModel.clientName);
    formData.append('supportTopic', freshDeskTicketModel.supportTopic);
    formData.append('modules', freshDeskTicketModel.modules);
    formData.append('subject', freshDeskTicketModel.subject);
    formData.append('message', freshDeskTicketModel.message);
    formData.append(
      'externalUserGuid',
      freshDeskTicketModel.externalUserGuid.toString()
    );
    formData.append('tenantUId', freshDeskTicketModel.tenantUId.toString());
    for (let file of freshDeskTicketModel.files) {
      formData.append('files', file);
    }
    return this.http.post<any>(
      `${this.apiUrl}${this.routeBase}/letsConnectRequest`,
      formData
    );
  }
}
