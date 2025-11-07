import { FreshDeskTicketModel } from '@app/core/models/ticket';
import { Guid } from 'guid-typescript';

export class GetAllAccountantsSupportTickets {
  static readonly type = '[TICKET] Get All Accountants Support Tickets ';

  constructor(public externalUserGUID: Guid) {}
}

export class SaveAccountantSupportTicket {
  static readonly type = '[TICKET] Save Accountant Support Ticket';

  constructor(public freshDeskTicketModel: FreshDeskTicketModel) {}
}
