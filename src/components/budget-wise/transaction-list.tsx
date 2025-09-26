'use client';

import type { Transaction } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';

type TransactionListProps = {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export default function TransactionList({ transactions, onDeleteTransaction }: TransactionListProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
            {transactions.length > 0 ? (
            <div className="space-y-4">
                {transactions.map(tx => (
                <div key={tx.id} className="flex items-center group">
                    <div className="flex-shrink-0 mr-4">
                    {tx.type === 'income' ? (
                        <ArrowUpCircle className="h-6 w-6 text-green-500" />
                    ) : (
                        <ArrowDownCircle className="h-6 w-6 text-red-500" />
                    )}
                    </div>
                    <div className="flex-1">
                    <p className="font-medium">{tx.description}</p>
                    <p className="text-sm text-muted-foreground">
                        {new Date(tx.date).toLocaleDateString()}
                    </p>
                    </div>
                    <div className="flex items-center">
                        <p
                            className={`font-semibold mr-4 ${
                            tx.type === 'income' ? 'text-green-500' : 'text-red-500'
                            }`}
                        >
                            {tx.type === 'income' ? '+' : '-'}
                            {formatCurrency(tx.amount)}
                        </p>
                         {tx.category && <Badge variant="secondary" className="mr-4 hidden md:inline-block">{tx.category}</Badge>}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => onDeleteTransaction(tx.id)}
                        >
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </div>
                </div>
                ))}
            </div>
            ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8 border border-dashed rounded-lg">
                <p>No transactions yet.</p>
                <p className="text-sm">Add one to get started!</p>
            </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}