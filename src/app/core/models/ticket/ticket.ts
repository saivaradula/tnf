import { Guid } from 'guid-typescript';

export class FreshDeskTicketModel {
  name: string;
  emailId: string;
  phoneNumber: string;
  clientName: string;
  supportTopic: string;
  modules: string;
  subject: string;
  message: string;
  externalUserGuid: Guid;
  tenantUId: Guid;
  files: Array<File>;
}
