'use client';

import { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { getContextualTipsForTask } from '@/lib/actions';
import { Lightbulb, Loader2, LocateFixed, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type ContextualTipsProps = {
  taskDescription: string;
};

type Tips = {
  suggestedLocation?: string;
  suggestedApp?: string;
  reasoning: string;
};

export default function ContextualTips({ taskDescription }: ContextualTipsProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [tips, setTips] = useState<Tips | null>(null);
  const { toast } = useToast();

  const handleFetchTips = async () => {
    setIsLoading(true);
    setTips(null);
    try {
      const location = await new Promise<GeolocationPosition | null>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve(pos),
          () => resolve(null) // Resolve with null on error/denial
        );
      });
      const locationString = location ? `${location.coords.latitude},${location.coords.longitude}` : undefined;
      const result = await getContextualTipsForTask(taskDescription, locationString);
      setTips(result);
    } catch (error) {
      console.error('Failed to get contextual tips:', error);
      toast({
        title: 'Error',
        description: 'Could not fetch tips for this task.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Popover onOpenChange={(open) => open && handleFetchTips()}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Lightbulb className="h-4 w-4 text-amber-400" />
          <span className="sr-only">Get Tips</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Productivity Tips</h4>
            <p className="text-sm text-muted-foreground">AI-powered suggestions for "{taskDescription}"</p>
          </div>
          <div className="grid gap-2">
            {isLoading && (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            )}
            {tips && (
              <div className="space-y-4">
                {tips.suggestedLocation && (
                  <div className="flex items-start gap-2">
                    <LocateFixed className="h-4 w-4 mt-1 flex-shrink-0 text-primary"/>
                    <div>
                      <p className="font-semibold text-sm">Suggested Location</p>
                      <p className="text-sm text-muted-foreground">{tips.suggestedLocation}</p>
                    </div>
                  </div>
                )}
                {tips.suggestedApp && (
                  <div className="flex items-start gap-2">
                    <ExternalLink className="h-4 w-4 mt-1 flex-shrink-0 text-primary"/>
                     <div>
                      <p className="font-semibold text-sm">Suggested App</p>
                      <p className="text-sm text-muted-foreground">{tips.suggestedApp}</p>
                    </div>
                  </div>
                )}
                 <div className="text-sm text-muted-foreground bg-secondary/50 p-2 rounded-md border">
                  <p className="font-semibold text-secondary-foreground mb-1">Reasoning:</p>
                  {tips.reasoning}
                 </div>
              </div>
            )}
            {!isLoading && !tips && (
                <p className="text-sm text-muted-foreground text-center py-4">No tips available for this task.</p>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
