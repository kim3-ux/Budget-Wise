'use client';

import type { Task, TaskPriority } from '@/lib/types';
import AddTaskForm from './add-task-form';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Inbox, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type TaskListProps = {
  tasks: Task[];
  onAddTask: (data: { description: string; estimatedTime: number; priority: TaskPriority }) => void;
  onDeleteTask: (taskId: string) => void;
};

export default function TaskList({ tasks, onAddTask, onDeleteTask }: TaskListProps) {
    const priorityColors = {
        high: 'bg-red-500/20 text-red-700 border-red-500/30 hover:bg-red-500/30 dark:text-red-300',
        medium: 'bg-amber-500/20 text-amber-700 border-amber-500/30 hover:bg-amber-500/30 dark:text-amber-300',
        low: 'bg-green-500/20 text-green-700 border-green-500/30 hover:bg-green-500/30 dark:text-green-300',
    };

  return (
    <div className="flex flex-col gap-4 h-full">
      <h2 className="text-2xl font-bold font-headline">Task Inbox</h2>
      <AddTaskForm onAddTask={onAddTask} />
      <div className="flex-1 overflow-y-auto pr-2 -mr-2">
        {tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.map(task => (
              <Card key={task.id} className="group transition-shadow hover:shadow-md">
                <CardContent className="p-3 flex items-center justify-between">
                  <div className="flex-1 space-y-1">
                    <p className="font-medium leading-tight">{task.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{task.estimatedTime} min</span>
                      <Badge variant="outline" className={cn("capitalize text-xs", priorityColors[task.priority])}>
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => onDeleteTask(task.id)}
                    >
                    <Trash2 className="h-4 w-4 text-destructive" />
                    <span className="sr-only">Delete Task</span>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4 border border-dashed rounded-lg">
            <Inbox className="w-12 h-12 mb-2" />
            <h3 className="font-semibold">Inbox Zero!</h3>
            <p className="text-sm">Add tasks to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
