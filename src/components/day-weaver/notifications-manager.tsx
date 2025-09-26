'use client';

import { useEffect, useRef } from 'react';
import type { ScheduledTask } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

type NotificationsManagerProps = {
  schedule: ScheduledTask[];
};

export default function NotificationsManager({ schedule }: NotificationsManagerProps) {
  const { toast } = useToast();
  const scheduledNotifications = useRef<Set<string>>(new Set());

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          toast({
            title: 'Notifications Enabled',
            description: 'You will now receive reminders for your tasks.',
          });
        } else {
            toast({
                title: 'Notifications Denied',
                description: 'You can enable notifications in your browser settings.',
                variant: 'destructive',
            });
        }
      });
    }
  }, [toast]);

  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = [];

    if (Notification.permission === 'granted') {
      schedule.forEach(task => {
        if (task.completed || scheduledNotifications.current.has(task.id)) {
          return;
        }

        const [hours, minutes] = task.startTime.split(':').map(Number);
        const now = new Date();
        const taskTime = new Date();
        taskTime.setHours(hours, minutes, 0, 0);

        const timeUntil = taskTime.getTime() - now.getTime();

        if (timeUntil > 0 && timeUntil < 24 * 60 * 60 * 1000) { // Only schedule for today
          const timeoutId = setTimeout(() => {
            new Notification('Task Starting!', {
              body: `Time for: ${task.description}`,
              icon: '/favicon.ico', // Replace with a real icon if available
            });
            scheduledNotifications.current.delete(task.id);
          }, timeUntil);
          timeoutIds.push(timeoutId);
          scheduledNotifications.current.add(task.id);
        }
      });
    }

    return () => {
      timeoutIds.forEach(clearTimeout);
    };
  }, [schedule]);

  return null;
}
