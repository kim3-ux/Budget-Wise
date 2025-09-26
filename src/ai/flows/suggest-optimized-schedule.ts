'use server';

/**
 * @fileOverview Suggests an optimized daily schedule based on user-defined tasks, priorities, estimated times, and constraints.
 *
 * - suggestOptimizedSchedule - A function that suggests an optimized schedule.
 * - SuggestOptimizedScheduleInput - The input type for the suggestOptimizedSchedule function.
 * - SuggestOptimizedScheduleOutput - The return type for the suggestOptimizedSchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TaskSchema = z.object({
  id: z.string().describe('Unique identifier for the task.'),
  description: z.string().describe('Description of the task.'),
  priority: z.enum(['high', 'medium', 'low']).describe('Priority of the task.'),
  estimatedTime: z.number().describe('Estimated time in minutes to complete the task.'),
});

const ConstraintSchema = z.object({
  type: z.enum(['break', 'meeting']).describe('Type of constraint.'),
  startTime: z.string().describe('Start time of the constraint (e.g., 9:00 AM).'),
  duration: z.number().describe('Duration of the constraint in minutes.'),
});

export const SuggestOptimizedScheduleInputSchema = z.object({
  tasks: z.array(TaskSchema).describe('Array of tasks to schedule.'),
  constraints: z.array(ConstraintSchema).describe('Array of time constraints.'),
});

export type SuggestOptimizedScheduleInput = z.infer<
  typeof SuggestOptimizedScheduleInputSchema
>;

const ScheduledTaskSchema = TaskSchema.extend({
  startTime: z.string().describe('Start time of the scheduled task (e.g., 9:00 AM).'),
});

export const SuggestOptimizedScheduleOutputSchema = z.object({
  schedule: z.array(ScheduledTaskSchema).describe('Optimized schedule of tasks.'),
  contextualTips: z
    .array(z.string())
    .describe('Contextual tips for enhancing productivity.'),
});

export type SuggestOptimizedScheduleOutput = z.infer<
  typeof SuggestOptimizedScheduleOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'suggestOptimizedSchedulePrompt',
  input: {schema: SuggestOptimizedScheduleInputSchema},
  output: {schema: SuggestOptimizedScheduleOutputSchema},
  prompt: `You are an AI assistant that specializes in creating optimized daily schedules for users. You will take into account task priorities, estimated times, and user-defined constraints.

Tasks:
{{#each tasks}}
- Description: {{description}}, Priority: {{priority}}, Estimated Time: {{estimatedTime}} minutes
{{/each}}

Constraints:
{{#each constraints}}
- Type: {{type}}, Start Time: {{startTime}}, Duration: {{duration}} minutes
{{/each}}

Based on the tasks and constraints, create an optimized schedule and provide contextual tips to enhance productivity. The schedule should maximize the completion of high-priority tasks while respecting time constraints.

Output the schedule as a JSON array of tasks, each with a start time (e.g., "9:00 AM"). Also, include an array of contextual tips as strings.

Make sure the final output conforms to the following JSON schema:
${JSON.stringify(SuggestOptimizedScheduleOutputSchema.shape, null, 2)}`,
});

const suggestOptimizedScheduleFlow = ai.defineFlow(
  {
    name: 'suggestOptimizedScheduleFlow',
    inputSchema: SuggestOptimizedScheduleInputSchema,
    outputSchema: SuggestOptimizedScheduleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

export async function suggestOptimizedSchedule(
  input: SuggestOptimizedScheduleInput
): Promise<SuggestOptimizedScheduleOutput> {
  return suggestOptimizedScheduleFlow(input);
}
