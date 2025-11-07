import { Component } from '@angular/core';

export interface PeriodicElement {
  invoice: string;
  customer: string;
  date: string;
  days: number;
  duedate: string;
  total: string;
  amount: string;
  last: string;
  sent: string;
  status: string;
}

export interface PeriodicElement1 {
  estimate: string;
  customer: string;
  date: string;
  ondate: string;
  total: string;
  status: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
  {
    invoice: 'INV001',
    customer: 'Demo_Client A',
    date: '26-Jan-2024',
    days: 1,
    duedate: '26-Jan-2024',
    total: '208.00',
    amount: '208.00',
    last: '26-Jan-2024',
    sent: '26-Jan-2024',
    status: 'Active',
  },
  {
    invoice: 'INV002',
    customer: 'Demo_Client A',
    date: '26-Jan-2024',
    days: 2,
    duedate: '26-Jan-2024',
    total: '208.00',
    amount: '208.00',
    last: '26-Jan-2024',
    sent: '26-Jan-2024',
    status: 'Active',
  },
];

const ELEMENT_DATA1: PeriodicElement1[] = [
  {
    estimate: 'EST001',
    customer: 'Demo_Client A',
    date: '26-Jan-2024',
    ondate: '26-Jan-2024',
    total: '208.00',
    status: 'Active',
  },
  {
    estimate: 'EST001',
    customer: 'Demo_Client A',
    date: '26-Jan-2024',
    ondate: '26-Jan-2024',
    total: '208.00',
    status: 'Active',
  },
];

@Component({
  selector: 'app-fees-demo-data',
  templateUrl: './fees-demo-data.component.html',
  styleUrls: ['./fees-demo-data.component.scss'],
})
export class FeesDemoDataComponent {
  displayedColumns: string[] = [
    'invoice',
    'customer',
    'date',
    'days',
    'duedate',
    'total',
    'amount',
    'last',
    'sent',
    'status',
  ];
  displayedColumns1: string[] = [
    'estimate',
    'customer',
    'date',
    'ondate',
    'total',
    'status',
  ];
  dataSource = ELEMENT_DATA;
  dataSource1 = ELEMENT_DATA1;
}
