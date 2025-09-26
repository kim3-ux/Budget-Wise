'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Task, ScheduledTask, TaskPriority } from '@/lib/types';
import { getOptimizedSchedule, exportToSheet } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/day-weaver/header';
import TaskList from '@/components/day-weaver/task-list';
import ScheduleView from '@/components/day-weaver/schedule-view';
import NotificationsManager from '@/components/day-weaver/notifications-manager';
import { v4 as uuidv4 } from 'uuid';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';

const initialTasks: Task[] = [
  { id: '1', description: 'Morning workout session', estimatedTime: 45, priority: 'medium', completed: true },
  { id: '2', description: 'Review quarterly report', estimatedTime: 90, priority: 'high', completed: false },
  { id: '3', description: 'Team stand-up meeting', estimatedTime: 15, priority: 'high', completed: true },
  { id: '4', description: 'Brainstorm new project ideas', estimatedTime: 60, priority: 'medium', completed: false },
  { id: '5', description: 'Lunch break', estimatedTime: 60, priority: 'low', completed: true },
  { id: '6', description: 'Code review for feature branch', estimatedTime: 45, priority: 'high', completed: false },
];

const initialSchedule: ScheduledTask[] = [
    { id: '1', description: 'Morning workout session', estimatedTime: 45, priority: 'medium', completed: true, startTime: '07:00'},
    { id: '3', description: 'Team stand-up meeting', estimatedTime: 15, priority: 'high', completed: true, startTime: '09:00'},
    { id: '5', description: 'Lunch break', estimatedTime: 60, priority: 'low', completed: true, startTime: '12:00'},
];

// This is a workaround for a bug in Next.js/React that causes
// uuid to return the same id for multiple renders in dev mode
const generateId = () => {
  const [id, setId] = useState('');
  useEffect(() => {
    setId(uuidv4());
  }, []);
  return id;
};

export default function DayWeaverPage() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks.filter(t => !initialSchedule.find(s => s.id === t.id)));
  const [schedule, setSchedule] = useState<ScheduledTask[]>(initialSchedule);
  const [isWeaving, setIsWeaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [sheetId, setSheetId] = useState('');
  const [isSheetDialogOpen, setIsSheetDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAddTask = (taskData: { description: string; estimatedTime: number; priority: TaskPriority }) => {
    const newTask: Task = {
      id: uuidv4(),
      ...taskData,
      completed: false,
    };
    setTasks(prev => [...prev, newTask]);
    toast({
      title: "Task Added",
      description: `"${taskData.description}" has been added to your inbox.`,
    });
  };

  const allScheduledTasks = useMemo(() => [...schedule].sort((a, b) => a.startTime.localeCompare(b.startTime)), [schedule]);

  const handleToggleComplete = (taskId: string) => {
    const toggleInSchedule = (items: ScheduledTask[]) => 
      items.map(task => task.id === taskId ? { ...task, completed: !task.completed } : task);

    const toggleInTasks = (items: Task[]) => 
      items.map(task => task.id === taskId ? { ...task, completed: !task.completed } : task);

    setSchedule(toggleInSchedule);
    setTasks(toggleInTasks);
  };
  
  const handleDeleteTask = (taskId: string) => {
    const taskToDelete = tasks.find(t => t.id === taskId) || schedule.find(s => s.id === taskId);
    setTasks(prev => prev.filter(task => task.id !== taskId));
    setSchedule(prev => prev.filter(task => task.id !== taskId));
    if (taskToDelete) {
      toast({
        title: "Task Deleted",
        description: `"${taskToDelete.description}" has been removed.`,
        variant: "destructive",
      });
    }
  };

  const handleWeaveSchedule = async () => {
    if (tasks.length === 0) {
      toast({
        title: "No tasks to schedule",
        description: "Add some tasks to your inbox before weaving your day.",
      });
      return;
    }
    setIsWeaving(true);
    try {
      const aiTasks = tasks.map(({ id, description, priority, estimatedTime }) => ({ id, description, priority, estimatedTime }));
      // For now, we pass empty constraints. This can be expanded later.
      const result = await getOptimizedSchedule(aiTasks, []);
      
      const newScheduledTasks = result.schedule.map(scheduledTask => {
        const originalTask = tasks.find(t => t.id === scheduledTask.id);
        return {
          ...scheduledTask,
          completed: originalTask?.completed || false,
        };
      });

      setSchedule(prev => [...prev, ...newScheduledTasks].sort((a,b) => a.startTime.localeCompare(b.startTime)));
      setTasks([]);
      toast({
        title: "Your Day is Woven!",
        description: "Your optimized schedule has been created.",
      });

      if (result.contextualTips && result.contextualTips.length > 0) {
        setTimeout(() => {
          toast({
            title: "Productivity Tip",
            description: result.contextualTips[0],
            duration: 7000,
          })
        }, 1000);
      }

    } catch (error) {
      console.error("Error weaving schedule:", error);
      toast({
        title: "Weaving Failed",
        description: "Could not generate a schedule. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsWeaving(false);
    }
  };

  const handleExportToSheet = async () => {
    if (!sheetId) {
      toast({
        title: 'Google Sheet ID is missing',
        description: 'Please provide a Google Sheet ID to export the report.',
        variant: 'destructive',
      });
      return;
    }
    setIsExporting(true);
    setIsSheetDialogOpen(false);
    try {
      const result = await exportToSheet(allScheduledTasks, sheetId);
      toast({
        title: 'Export Successful',
        description: `Successfully exported ${result.updatedCells} cells to your Google Sheet.`,
      });
    } catch (error) {
      console.error('Error exporting to sheet:', error);
      toast({
        title: 'Export Failed',
        description: 'Could not export the schedule. Please check the Sheet ID and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const progress = useMemo(() => {
    const totalTasks = schedule.length;
    if (totalTasks === 0) return 0;
    const completedTasks = schedule.filter(task => task.completed).length;
    return (completedTasks / totalTasks) * 100;
  }, [schedule]);

  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body">
      <Header
        progress={progress}
        onWeave={handleWeaveSchedule}
        weaving={isWeaving}
        exporting={isExporting}
        onExport={() => setIsSheetDialogOpen(true)}
      />
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-full md:w-1/3 lg:w-1/4 h-full overflow-y-auto p-4 border-r border-border flex flex-col gap-4">
          <TaskList tasks={tasks} onAddTask={handleAddTask} onDeleteTask={handleDeleteTask} />
        </aside>
        <main className="flex-1 h-full overflow-y-auto p-4 md:p-6">
          <NotificationsManager schedule={allScheduledTasks} />
          <ScheduleView schedule={allScheduledTasks} onToggleComplete={handleToggleComplete} onDeleteTask={handleDeleteTask} />
        </main>
      </div>
      <Dialog open={isSheetDialogOpen} onOpenChange={setIsSheetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export to Google Sheet</DialogTitle>
            <DialogDescription>
              Enter the ID of your Google Sheet to export the daily task report. You can find the ID in the sheet's URL.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Input
              id="sheetId"
              placeholder="Google Sheet ID"
              value={sheetId}
              onChange={(e) => setSheetId(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSheetDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleExportToSheet}>Export</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
