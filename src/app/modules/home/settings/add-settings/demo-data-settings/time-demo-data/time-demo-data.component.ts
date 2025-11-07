import { Component } from '@angular/core';
export interface PeriodicElement {
  name: string;
  teammate: string;
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
  total: string;
}

const ELEMENT_DATA: PeriodicElement[] = [
  {
    name: 'Demo_Fixed Price Service(Demo_Client A)',
    teammate: 'Harvey Thornton',
    monday: '00.00',
    tuesday: '00.00',
    wednesday: '00.00',
    thursday: '01.00',
    friday: '00.00',
    saturday: '00.00',
    sunday: '00.00',
    total: '01.00',
  },
  {
    name: 'Demo_Fixed Price Service(Demo_Client A)',
    teammate: 'Harvey Thornton',
    monday: '00.00',
    tuesday: '00.00',
    wednesday: '00.00',
    thursday: '00.00',
    friday: '01.00',
    saturday: '00.00',
    sunday: '00.00',
    total: '01.00',
  },
];
@Component({
  selector: 'app-time-demo-data',
  templateUrl: './time-demo-data.component.html',
  styleUrls: ['./time-demo-data.component.scss'],
})
export class TimeDemoDataComponent {
  displayedColumns: string[] = [
    'name',
    'teammate',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
    'total',
  ];
  dataSource = ELEMENT_DATA;
}
