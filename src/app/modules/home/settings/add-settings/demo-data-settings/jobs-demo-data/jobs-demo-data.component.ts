import { Component } from '@angular/core';
export interface PeriodicElement {
  id: string;
  status: string;
  subtask: string;
  client: string;
  task: string;
  user: string;
  estimatetime: string;
  loggedtime: string;
  fees: string;
  spent: string;
  remaining: string;
  cost: string;
  feestype: string;
  startdate: string;
  enddate: string;
  createdby: string;
  createdon: string;
  completeby: string;
  completeon: string;
  recurring: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
  {
    id: 'JOB001',
    status: 'Active',
    subtask: '0/1',
    client: 'Client A',
    task: 'Demo_Task 1',
    user: 'Demo_Harvey Thornton',
    estimatetime: '10:00',
    loggedtime: '10:00',
    fees: '1.00/hr',
    spent: '10.00',
    remaining: '10.00',
    cost: '20.00',
    feestype: 'Time and Fees',
    startdate: '23-Jan-2024',
    enddate: '26-Jan-2024',
    createdby: '',
    createdon: '23-Jan-2024',
    completeby: '',
    completeon: '26-Jan-2024',
    recurring: '-',
  },
  {
    id: 'JOB002',
    status: 'Active',
    subtask: '0/2',
    client: 'Client B',
    task: 'Demo_Task 2',
    user: 'Demo_Mason Vincent',
    estimatetime: '20:00',
    loggedtime: '20:00',
    fees: '2.00/hr',
    spent: '20.00',
    remaining: '20.00',
    cost: '30.00',
    feestype: 'Fixed Price',
    startdate: '23-Jan-2024',
    enddate: '26-Jan-2024',
    createdby: '',
    createdon: '23-Jan-2024',
    completeby: '',
    completeon: '26-Jan-2024',
    recurring: '-',
  },
];

@Component({
  selector: 'app-jobs-demo-data',
  templateUrl: './jobs-demo-data.component.html',
  styleUrls: ['./jobs-demo-data.component.scss'],
})
export class JobsDemoDataComponent {
  displayedColumns: string[] = [
    'id',
    'status',
    'subtask',
    'client',
    'task',
    'user',
    'estimatetime',
    'loggedtime',
    'fees',
    'spent',
    'remaining',
    'cost',
    'feestype',
    'startdate',
    'enddate',
    'createdby',
    'createdon',
    'completeby',
    'completeon',
    'recurring',
  ];
  dataSource = ELEMENT_DATA;
}
