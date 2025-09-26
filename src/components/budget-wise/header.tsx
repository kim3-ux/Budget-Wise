'use client';

import { PiggyBank, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <PiggyBank className="h-8 w-8 text-primary" />
        <h1 className="text-xl md:text-2xl font-bold font-headline text-foreground">
          Budget Wise
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <Button variant="ghost">
            <BrainCircuit className="mr-2"/>
            AI Insights
        </Button>
      </div>
    </header>
  );
}
