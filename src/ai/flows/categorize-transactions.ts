'use server';
/**
 * @fileOverview Categorizes a list of financial transactions.
 *
 * - categorizeTransactions - A function that assigns a category to each transaction.
 * - CategorizeTransactionsInput - The input type for the categorizeTransactions function.
 * - CategorizeTransactionsOutput - The return type for the categorizeTransactions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TransactionSchema = z.object({
  id: z.string(),
  description: z.string(),
  amount: z.number(),
  type: z.enum(['income', 'expense']),
  date: z.string(),
});

export const CategorizeTransactionsInputSchema = z.object({
  transactions: z
    .array(TransactionSchema)
    .describe('The list of transactions to categorize.'),
  categories: z
    .array(z.string())
    .describe('The list of available categories to choose from.'),
});
export type CategorizeTransactionsInput = z.infer<
  typeof CategorizeTransactionsInputSchema
>;

const CategorizedTransactionSchema = TransactionSchema.extend({
  category: z.string().describe('The assigned category for the transaction.'),
});

export const CategorizeTransactionsOutputSchema = z.object({
  categorizedTransactions: z.array(CategorizedTransactionSchema),
});
export type CategorizeTransactionsOutput = z.infer<
  typeof CategorizeTransactionsOutputSchema
>;

const categorizeTransactionsFlow = ai.defineFlow(
  {
    name: 'categorizeTransactionsFlow',
    inputSchema: CategorizeTransactionsInputSchema,
    outputSchema: CategorizeTransactionsOutputSchema,
  },
  async ({ transactions, categories }) => {
    const prompt = `You are an expert financial assistant. Your task is to categorize a list of financial transactions based on their description.

    For each transaction, assign one of the following categories:
    ${categories.join(', ')}, or "Other".

    Transactions to categorize:
    {{#each transactions}}
    - ID: {{id}}, Description: "{{description}}", Amount: {{amount}}, Type: {{type}}
    {{/each}}
    
    Return the result as a JSON object containing a "categorizedTransactions" array. Each object in the array must include the original transaction fields (id, description, amount, type, date) and the new "category" field.`;

    const { output } = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-2.5-flash',
      output: {
        schema: CategorizeTransactionsOutputSchema,
        json: true,
      },
      context: {
        transactions,
      },
    });

    return output!;
  }
);

export async function categorizeTransactions(
  input: CategorizeTransactionsInput
): Promise<CategorizeTransactionsOutput> {
  return categorizeTransactionsFlow(input);
}
