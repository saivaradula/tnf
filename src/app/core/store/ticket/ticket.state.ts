import { Injectable } from '@angular/core';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { tap } from 'rxjs/operators';
import { TicketService } from '../../services';
import { GetAllAccountantsSupportTickets, SaveAccountantSupportTicket } from './ticket.action';

export class TicketStateInfo {
  accountantSupportTicketList: any;
  isSuccess?: boolean;
  id?: number;
  response?: any;
}

@State<TicketStateInfo>({
  name: 'ticket',
  defaults: {
    accountantSupportTicketList: [],
  },
})
@Injectable()
export class TicketState {
  constructor(private ticketService: TicketService) {}

  @Selector()
  static getAllAccountantSupportTickets(state: TicketStateInfo): any {
    return state.accountantSupportTicketList ?? [];
  }

  @Action(GetAllAccountantsSupportTickets, { cancelUncompleted: true })
  getAllAccountantsSupportTickets(
    { patchState }: StateContext<TicketStateInfo>,
    action: GetAllAccountantsSupportTickets
  ) {
    return this.ticketService
      .getAllAccountantsSupportTickets(action.externalUserGUID)
      .pipe(
        tap((res) => {
          patchState({
            accountantSupportTicketList: res.data.aaData,
          });
        })
      );
  }

  @Action(SaveAccountantSupportTicket)
  saveAccountantSupportTicket(
    { patchState }: StateContext<TicketStateInfo>,
    action: SaveAccountantSupportTicket
  ) {
    return this.ticketService
      .saveAccountantSupportTicket(action.freshDeskTicketModel)
      .pipe(
        tap((res) => {
          patchState({
            isSuccess: res.isSuccess,
            id: res?.valueResult?.ticket?.id,
            response: res,
          });
        })
      );
  }
}
