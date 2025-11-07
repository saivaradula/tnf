import { UserTimelogDetails } from './user-timelog-details';

export class UserTimelog {
  userId: string;
  name: string;
  currentDate: Date;
  totalHours: number;
  timelog: Array<UserTimelogDetails>;
}
