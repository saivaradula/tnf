import { Guid } from 'guid-typescript';

export class CalendarDetailModel {
  jobId: Guid;
  clientId: Guid;
  taskId: Guid;
  jobCode: string;
  clientName: string;
  taskName: string;
  startDate: string;
  endDate: string;
  jobStatus: number;
}

export class CalendarUserModel {
  universalId: Guid;
  name: string;
  totalHours: string;
}
