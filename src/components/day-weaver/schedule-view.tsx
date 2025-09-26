'use client';

import type { ScheduledTask } from '@/lib/types';
import TaskItem from './task-item';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

type ScheduleViewProps = {
  schedule: ScheduledTask[];
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
};

export default function ScheduleView({ schedule, onToggleComplete, onDeleteTask }: ScheduleViewProps) {
  const hours = Array.from({ length: 18 }, (_, i) => i + 6); // 6 AM to 11 PM

  if (schedule.length === 0) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
            <FileText className="w-16 h-16 mb-4" />
            <h2 className="text-2xl font-semibold">Your Day is a Blank Canvas</h2>
            <p className="mt-2 max-w-md">Your scheduled tasks will appear here. Add some tasks to your inbox and click "Weave my Day" to generate an optimized plan.</p>
        </div>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-headline">Today's Agenda</CardTitle>
      </CardHeader>
      <CardContent className="pr-0">
        <div className="relative pl-8">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border"></div>

          {hours.map(hour => {
            const tasksInHour = schedule.filter(task => {
              const taskHour = parseInt(task.startTime.split(':')[0], 10);
              return taskHour === hour;
            });
            const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
            const ampm = hour < 12 || hour === 24 ? 'AM' : 'PM';
            
            return (
              <div key={hour} className="relative flex items-start min-h-[4rem] mb-4">
                {/* Time marker */}
                <div className="absolute -left-8 top-0 flex items-center">
                  <div className="h-2 w-2 rounded-full bg-primary -translate-x-[3.5px]"></div>
                  <span className="text-xs font-semibold text-muted-foreground ml-3 w-10 text-right">
                    {formattedHour} {ampm}
                  </span>
                </div>
                
                {tasksInHour.length > 0 && (
                  <div className="pl-4 w-full space-y-2">
                    {tasksInHour.map(task => (
                      <TaskItem 
                        key={task.id} 
                        task={task} 
                        onToggleComplete={onToggleComplete}
                        onDeleteTask={onDeleteTask}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
