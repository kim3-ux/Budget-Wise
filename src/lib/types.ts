export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  description: string;
  estimatedTime: number; // in minutes
  priority: TaskPriority;
  completed: boolean;
}

export interface ScheduledTask extends Task {
  startTime: string; // e.g., "09:00"
}
