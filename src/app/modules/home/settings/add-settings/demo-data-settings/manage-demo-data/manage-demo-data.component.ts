import { Component } from '@angular/core';
export interface PeriodicElement {
  id: string;
  clients: string;
  name: string;
  email: string;
  phone: number;
  task: string;
  status: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
  {
    id: 'CLI001',
    clients: 'Demo_Client A',
    name: 'Client A',
    email: 'Demo_ClientA@timeandfeesdemo.com',
    phone: 2209550194,
    task: 'Demo_Task 1',
    status: 'Active',
  },
  {
    id: 'CLI002',
    clients: 'Demo_Client B',
    name: 'Client B',
    email: 'Demo_ClientB@timeandfeesdemo.com',
    phone: 5923897136,
    task: 'Demo_Task 2',
    status: 'Active',
  },
];

export interface PeriodicElementtask {
  id: string;
  tasks: string;
  subtask: string;
  status: string;
}

const ELEMENT_DATAtask: PeriodicElementtask[] = [
  {
    id: 'TSK001',
    tasks: 'Demo_Task 1',
    subtask: 'Demo_Subtask 1',
    status: 'Active',
  },
  {
    id: 'TSK002',
    tasks: 'Demo_Task 2',
    subtask: 'Demo_Subtask 2',
    status: 'Active',
  },
];

export interface PeriodicElementexpense {
  id: string;
  expense: string;
  status: string;
}

const ELEMENT_DATAexpense: PeriodicElementexpense[] = [
  {
    id: 'EXT001',
    expense: 'Demo_Expense Type 1',
    status: 'Active',
  },
  {
    id: 'EXT002',
    expense: 'Demo_Expense Type 2',
    status: 'Active',
  },
];

export interface PeriodicElementteammate {
  id: string;
  user: string;
  email: string;
  type: string;
  billablerate: string;
  costrate: string;
  status: string;
}

const ELEMENT_DATAteammate: PeriodicElementteammate[] = [
  {
    id: 'USR001',
    user: 'Demo_Harvey Thornton',
    email: 'Demo_UserA@timeandfeesdemo.com',
    type: 'Contractor',
    billablerate: '10.00',
    costrate: '10.00',
    status: 'Active',
  },
  {
    id: 'USR002',
    user: 'Demo_Mason Vincent',
    email: 'Demo_UserB@timeandfeesdemo.com',
    type: 'Employee',
    billablerate: '20.00',
    costrate: '20.00',
    status: 'Active',
  },
];

@Component({
  selector: 'app-manage-demo-data',
  templateUrl: './manage-demo-data.component.html',
  styleUrls: ['./manage-demo-data.component.scss'],
})
export class ManageDemoDataComponent {
  displayedColumns: string[] = [
    'id',
    'clients',
    'name',
    'email',
    'phone',
    'task',
    'status',
  ];
  displayedColumnstask: string[] = ['id', 'tasks', 'subtask', 'status'];

  displayedColumnsexpense: string[] = ['id', 'expense', 'status'];
  displayedColumnsteammate: string[] = [
    'id',
    'user',
    'email',
    'type',
    'billablerate',
    'costrate',
    'status',
  ];

  dataSource = ELEMENT_DATA;
  dataSourcetask = ELEMENT_DATAtask;
  dataSourceexpense = ELEMENT_DATAexpense;
  dataSourceteammate = ELEMENT_DATAteammate;
}
