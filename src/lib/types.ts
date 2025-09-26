export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  date: string; // ISO 8601 date string
  category?: string;
}

export type CategorizedTransaction = Transaction & {
  category: string;
};