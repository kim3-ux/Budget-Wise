'use client';

import { BrainCircuit, Loader2, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

type HeaderProps = {
  progress: number;
  onWeave: () => void;
  weaving: boolean;
  onExport: () => void;
  exporting: boolean;
};

export function Header({ progress, onWeave, weaving, onExport, exporting }: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <BrainCircuit className="h-8 w-8 text-primary" />
        <h1 className="text-xl md:text-2xl font-bold font-headline text-foreground">
          Day Weaver
        </h1>
      </div>
      <div className="flex items-center gap-4 w-1/3 max-w-sm">
        <div className="w-full">
           <Progress value={progress} className="h-2" />
           <p className="text-xs text-muted-foreground text-center mt-1">{Math.round(progress)}% complete</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Button onClick={onExport} disabled={exporting}>
          {exporting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <FileDown className="mr-2 h-4 w-4" />
              Download Report
            </>
          )}
        </Button>
        <Button onClick={onWeave} disabled={weaving}>
          {weaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Weaving...
            </>
          ) : (
            'Weave my Day'
          )}
        </Button>
      </div>
    </header>
  );
}
