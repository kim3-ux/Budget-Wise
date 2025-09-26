'use client';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Download, RotateCcw } from 'lucide-react';
import AddTransactionForm from '@/components/budget-wise/add-transaction-form';
import type { TransactionType } from '@/lib/types';

type ActionButtonsProps = {
    onAddTransaction: (data: {
        description: string;
        amount: number;
        type: TransactionType;
        date: Date;
    }) => void;
    onExport: () => void;
    onReset: () => void;
};

export function ActionButtons({ onAddTransaction, onExport, onReset }: ActionButtonsProps) {
    return (
        <div className="flex items-center gap-2">
            <AddTransactionForm onAddTransaction={onAddTransaction} />
            <Button variant="outline" onClick={onExport}>
                <Download className="mr-2 h-4 w-4" />
                Export
            </Button>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="icon">
                        <RotateCcw className="h-4 w-4" />
                        <span className="sr-only">Reset Transactions</span>
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete all your transaction data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={onReset}>Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
