import { UserModel } from './user.models';
import { Comment } from './comment.models';

export interface Task {
  id?: number;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  project?: { id: number; title: string };
  assignedTo?: UserModel[];
  comments?: Comment[];
}
