'use server';

import {
  categorizeTransactions,
  CategorizeTransactionsInput,
} from '@/ai/flows/categorize-transactions';
import type { Transaction } from './types';

export async function getCategorizedTransactions(
  transactions: Transaction[],
  categories: string[]
): Promise<any> {
  const input: CategorizeTransactionsInput = {
    transactions,
    categories,
  };
  return await categorizeTransactions(input);
}
