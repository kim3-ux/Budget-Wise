'use server';

import { suggestOptimizedSchedule, SuggestOptimizedScheduleInput } from '@/ai/flows/suggest-optimized-schedule';
import { receiveContextualTips, ContextualTipsInput } from '@/ai/flows/receive-contextual-tips';
import type { Task, ScheduledTask } from './types';
import * as xlsx from 'xlsx';

export async function getOptimizedSchedule(
  tasks: Omit<Task, 'completed'>[],
  constraints: SuggestOptimizedScheduleInput['constraints']
): Promise<any> {
  const input: SuggestOptimizedScheduleInput = {
    tasks,
    constraints,
  };
  return await suggestOptimizedSchedule(input);
}

export async function getContextualTipsForTask(
  taskDescription: string,
  userLocation?: string
): Promise<any> {
  const input: ContextualTipsInput = {
    taskDescription,
    userLocation,
  };
  return await receiveContextualTips(input);
}

export async function downloadExcelReport(tasks: ScheduledTask[]): Promise<Buffer> {
  const data = tasks.map(task => ({
    'ID': task.id,
    'Description': task.description,
    'Priority': task.priority,
    'Start Time': task.startTime,
    'Estimated Time (min)': task.estimatedTime,
    'Completed': task.completed ? 'Yes' : 'No',
  }));

  const worksheet = xlsx.utils.json_to_sheet(data);
  const workbook = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(workbook, worksheet, 'Daily Task Report');
  
  const buffer = xlsx.write(workbook, { bookType: 'xlsx', type: 'buffer' });
  return buffer;
}
