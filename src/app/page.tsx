'use client';

import { useState, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/hooks/use-toast';
import type { Transaction } from '@/lib/types';
import { Header } from '@/components/budget-wise/header';
import SummaryCards from '@/components/budget-wise/summary-cards';
import { TransactionsDataTable } from '@/components/budget-wise/transactions-data-table';
import { ActionButtons } from '@/components/budget-wise/action-buttons';
import * as XLSX from 'xlsx';


const initialTransactions: Transaction[] = [
  { id: uuidv4(), description: 'Initial Deposit', amount: 1500, type: 'income', date: new Date().toISOString(), category: 'Income' },
  { id: uuidv4(), description: 'Groceries', amount: 75.50, type: 'expense', date: new Date().toISOString(), category: 'Food' },
  { id: uuidv4(), description: 'Gasoline', amount: 40.00, type: 'expense', date: new Date().toISOString(), category: 'Transport' },
  { id: uuidv4(), description: 'Freelance Gig', amount: 300, type: 'income', date: new Date().toISOString(), category: 'Income' },
];

export default function BudgetWisePage() {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const { toast } = useToast();

  const handleAddTransaction = (data: { description: string; amount: number; type: 'income' | 'expense', date: Date }) => {
    const newTransaction: Transaction = {
      id: uuidv4(),
      ...data,
      date: data.date.toISOString(),
      category: 'Uncategorized'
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
  
  const handleDeleteSelected = (ids: string[]) => {
    setTransactions(prev => prev.filter(tx => !ids.includes(tx.id)));
    toast({
        title: `${ids.length} Transaction(s) Deleted`,
        description: "The selected transactions have been removed.",
        variant: "destructive",
    });
  };


  const handleResetTransactions = () => {
    setTransactions([]);
    toast({
        title: "Transactions Reset",
        description: "All transactions have been deleted.",
        variant: "destructive",
    });
  };

  const handleExportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(sortedTransactions);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
    XLSX.writeFile(workbook, 'budget-wise-transactions.xlsx');
    toast({
      title: 'Export Successful',
      description: 'Your transactions have been exported to Excel.',
    });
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
    <div className="flex flex-col min-h-screen bg-background text-foreground font-body">
      <Header />
      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <div className="container mx-auto space-y-6">
          <SummaryCards totalIncome={totalIncome} totalExpenses={totalExpenses} balance={balance} />
          
          <div className="flex justify-end">
            <ActionButtons
              onAddTransaction={handleAddTransaction}
              onExport={handleExportToExcel}
              onReset={handleResetTransactions}
            />
          </div>

          <TransactionsDataTable 
            data={sortedTransactions}
            onDeleteTransaction={handleDeleteTransaction}
            onDeleteSelected={handleDeleteSelected}
          />
        </div>
      </main>
    </div>
  );
}
