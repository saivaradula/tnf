import { UserRole } from '../project/project-analysis';

export class Roles {
  universalId?: string;
  name: string;
  isArchived?: boolean;
  totalRecords?: number;
  isSelected?: boolean;
  userIds?: Array<string>;
  userRoles?: Array<UserRole>;
  roleCode?: string;
}
