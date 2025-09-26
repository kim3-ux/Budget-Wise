'use server';

import { suggestOptimizedSchedule, SuggestOptimizedScheduleInput } from '@/ai/flows/suggest-optimized-schedule';
import { receiveContextualTips, ContextualTipsInput } from '@/ai/flows/receive-contextual-tips';
import type { Task } from './types';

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
