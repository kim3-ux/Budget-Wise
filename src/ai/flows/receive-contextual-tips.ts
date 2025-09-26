// src/ai/flows/receive-contextual-tips.ts
'use server';
/**
 * @fileOverview Provides contextual tips for tasks to enhance productivity.
 *
 * - receiveContextualTips - A function that suggests relevant locations or apps for a given task.
 * - ContextualTipsInput - The input type for the receiveContextualTips function.
 * - ContextualTipsOutput - The return type for the receiveContextualTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const ContextualTipsInputSchema = z.object({
  taskDescription: z.string().describe('The description of the task for which to provide contextual tips.'),
  userLocation: z.string().optional().describe('The user\u2019s current location, if available.'),
});
export type ContextualTipsInput = z.infer<typeof ContextualTipsInputSchema>;

export const ContextualTipsOutputSchema = z.object({
  suggestedLocation: z.string().optional().describe('A suggested nearby location relevant to the task.'),
  suggestedApp: z.string().optional().describe('A suggested external app that could enhance the task.'),
  reasoning: z.string().describe('The AI\u2019s reasoning for the suggestions.'),
});
export type ContextualTipsOutput = z.infer<typeof ContextualTipsOutputSchema>;

const contextualTipsPrompt = ai.definePrompt({
  name: 'contextualTipsPrompt',
  input: {schema: ContextualTipsInputSchema},
  output: {schema: ContextualTipsOutputSchema},
  prompt: `You are a helpful assistant providing contextual tips for tasks.

  Task: {{{taskDescription}}}

  {% if userLocation %}User Location: {{{userLocation}}},{% endif %}

  Based on the task description and the user's location (if provided), suggest a relevant nearby location and/or an external app that could enhance the user's productivity or work quality. Explain your reasoning.

  If a location is not relevant, leave suggestedLocation blank. If an app is not relevant, leave suggestedApp blank.
`,
});

const receiveContextualTipsFlow = ai.defineFlow(
  {
    name: 'receiveContextualTipsFlow',
    inputSchema: ContextualTipsInputSchema,
    outputSchema: ContextualTipsOutputSchema,
  },
  async input => {
    const {output} = await contextualTipsPrompt(input);
    return output!;
  }
);

export async function receiveContextualTips(input: ContextualTipsInput): Promise<ContextualTipsOutput> {
  return receiveContextualTipsFlow(input);
}
