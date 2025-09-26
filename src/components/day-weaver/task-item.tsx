'use client';

import type { ScheduledTask } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import ContextualTips from './contextual-tips';
import { cn } from '@/lib/utils';

type TaskItemProps = {
  task: ScheduledTask;
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
};

export default function TaskItem({ task, onToggleComplete, onDeleteTask }: TaskItemProps) {
  const priorityColors = {
    high: 'bg-red-500/20 text-red-700 border-red-500/30 hover:bg-red-500/30 dark:text-red-300',
    medium: 'bg-amber-500/20 text-amber-700 border-amber-500/30 hover:bg-amber-500/30 dark:text-amber-300',
    low: 'bg-green-500/20 text-green-700 border-green-500/30 hover:bg-green-500/30 dark:text-green-300',
  };

  const startTime = task.startTime;
  const endTimeDate = new Date();
  const [hours, minutes] = task.startTime.split(':').map(Number);
  endTimeDate.setHours(hours, minutes + task.estimatedTime, 0, 0);
  const endTime = endTimeDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <Card className={cn(
        'transition-all group', 
        task.completed ? 'bg-muted/50 border-dashed' : 'bg-card'
    )}>
      <CardContent className="p-3 flex items-start gap-3">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={() => onToggleComplete(task.id)}
          className="mt-1"
        />
        <div className="flex-1 space-y-1">
          <label
            htmlFor={`task-${task.id}`}
            className={cn(
              "font-medium leading-none cursor-pointer",
              task.completed && "line-through text-muted-foreground"
            )}
          >
            {task.description}
          </label>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{startTime} - {endTime}</span>
            <span>({task.estimatedTime} min)</span>
            <Badge variant="outline" className={cn("capitalize", priorityColors[task.priority])}>
              {task.priority}
            </Badge>
          </div>
        </div>
        <div className="flex items-center">
          {!task.completed && <ContextualTips taskDescription={task.description} />}
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => onDeleteTask(task.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
            <span className="sr-only">Delete Task</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
