import { Component } from '@angular/core';

export interface PeriodicElement {
  id: string;
  expensetype: string;
  client: string;
  task: string;
  user: string;
  created: string;
  billable: string;
  total: string;
  status: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
  {
    id: 'Demo_Expense Type 1',
    expensetype: 'Demo_Expense Type 1',
    client: 'Demo_Client A',
    task: 'Demo_Task 1',
    user: 'Harvey Thornton',
    created: '26-Jan-2024',
    billable: '',
    total: '10.00',
    status: 'Approved',
  },
  {
    id: 'Demo_Expense Type 2',
    expensetype: 'Demo_Expense Type 2',
    client: 'Demo_Client B',
    task: 'Demo_Task 2',
    user: 'Mason Vincent',
    created: '26-Jan-2024',
    billable: '',
    total: '20.00',
    status: 'Unsubmitted',
  },
];

@Component({
  selector: 'app-expenses-demo-data',
  templateUrl: './expenses-demo-data.component.html',
  styleUrls: ['./expenses-demo-data.component.scss'],
})
export class ExpensesDemoDataComponent {
  displayedColumns: string[] = [
    'id',
    'expensetype',
    'client',
    'task',
    'user',
    'created',
    'billable',
    'total',
    'status',
  ];
  dataSource = ELEMENT_DATA;
}
