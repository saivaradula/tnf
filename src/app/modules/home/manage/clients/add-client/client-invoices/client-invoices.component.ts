import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatSort } from '@angular/material/sort';
import { CommonNotificationText, InvoiceFilteredStatus } from '@app/core/enums';
import {
  InvoiceParameters,
  Invoices,
  MainListParameters,
} from '@app/core/models';
import { GetClientInvoicesByClientId } from '@app/core/store';
import { Store } from '@ngxs/store';
import { Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-client-invoices',
  templateUrl: './client-invoices.component.html',
  styleUrls: ['./client-invoices.component.scss'],
})
export class ClientInvoicesComponent implements OnInit {
  commonNotificationText = CommonNotificationText;
  displayedColumns: string[] = [
    'id',
    'date',
    'dueDays',
    'totalInvoiceAmount',
    'totalPaidAmount',
    'totalDueAmount',
    'lastReceivedOn',
    'lastSentOn',
    'status',
  ];
  listParameters: MainListParameters = new MainListParameters();
  invoiceList: Invoices[];
  clientId: any;

  @Input()
  triggerId: Observable<any>;

  statusFilter = InvoiceFilteredStatus;
  clientInvoiceSubscription: Subscription;

  @ViewChild(MatSort) sort: MatSort;

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.clientInvoiceSubscription = this.triggerId.subscribe((data) => {
      if (data) {
        this.clientId = data;
        this.getList();
      }
    });
  }

  ngOnDestroy(): void {
    this.clientInvoiceSubscription?.unsubscribe();
  }

  getParamter(): any {
    const queryParams: InvoiceParameters = {
      pageNumber: this.listParameters.pageNumber,
      pageSize: this.listParameters.pageSize,
      sortBy: this.listParameters.sortBy,
      sortOrder: this.listParameters.sortOrder,
      search: this.listParameters.search,
      filter: 0,
    };

    return queryParams;
  }

  getList(): void {
    this.store
      .dispatch(
        new GetClientInvoicesByClientId(this.clientId, this.getParamter())
      )
      .subscribe((res) => {
        this.invoiceList = res.client.invoiceList;
      });
  }

  sorting(sortBy: string, sortOrder: string): void {
    this.listParameters.sortOrder = sortOrder === 'asc' ? true : false;
    this.listParameters.sortBy = sortBy;
    this.getList();
  }
}
