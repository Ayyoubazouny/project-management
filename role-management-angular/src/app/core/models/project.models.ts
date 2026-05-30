import { Task } from './task.models';

export interface Project {
  id?: number;
  title: string;
  description: string;
  tasks?: Task[];
}

export interface ProjectProgress {
  todoPercentage: number;
  inProgressPercentage: number;
  donePercentage: number;
  todoCount: number;
  inProgressCount: number;
  doneCount: number;
  totalTasks: number;
}
