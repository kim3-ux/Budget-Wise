'use client';

import { useState, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import type { Transaction, TransactionType } from '@/lib/types';
import { Header } from '@/components/budget-wise/header';
import AddTransactionForm from '@/components/budget-wise/add-transaction-form';
import SummaryCards from '@/components/budget-wise/summary-cards';
import TransactionList from '@/components/budget-wise/transaction-list';

const initialTransactions: Transaction[] = [
  { id: uuidv4(), description: 'Initial Deposit', amount: 1500, type: 'income', date: new Date().toISOString() },
  { id: uuidv4(), description: 'Groceries', amount: 75.50, type: 'expense', date: new Date().toISOString() },
  { id: uuidv4(), description: 'Gasoline', amount: 40.00, type: 'expense', date: new Date().toISOString() },
  { id: uuidv4(), description: 'Freelance Gig', amount: 300, type: 'income', date: new Date().toISOString() },
];

export default function BudgetWisePage() {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const { toast } = useToast();

  const handleAddTransaction = (data: { description: string; amount: number; type: TransactionType }) => {
    const newTransaction: Transaction = {
      id: uuidv4(),
      date: new Date().toISOString(),
      ...data,
    };
    setTransactions(prev => [newTransaction, ...prev]);
    toast({
      title: "Transaction Added",
      description: `Added "${data.description}" to your transactions.`,
    });
  };

  const handleDeleteTransaction = (id: string) => {
    const txToDelete = transactions.find(tx => tx.id === id);
    setTransactions(prev => prev.filter(tx => tx.id !== id));
    if (txToDelete) {
        toast({
            title: "Transaction Deleted",
            description: `Removed "${txToDelete.description}".`,
            variant: "destructive",
        });
    }
  };

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const income = transactions
      .filter(tx => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expenses = transactions
      .filter(tx => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
    };
  }, [transactions]);
  
  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions]);

  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body">
      <Header />
      <main className="flex-1 overflow-hidden">
        <div className="container mx-auto p-4 md:p-6 h-full flex flex-col gap-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="md:w-2/3">
                  <SummaryCards totalIncome={totalIncome} totalExpenses={totalExpenses} balance={balance} />
              </div>
              <div className="md:w-1/3">
                  <AddTransactionForm onAddTransaction={handleAddTransaction} />
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              <TransactionList transactions={sortedTransactions} onDeleteTransaction={handleDeleteTransaction} />
            </div>
        </div>
      </main>
    </div>
  );
}
