import { Alert } from 'react-native';
import { Task } from '../types';

// Simple in-app notification using native alerts
// This is completely local and requires NO external services or accounts

interface ScheduledNotification {
  taskId: string;
  title: string;
  message: string;
  intervalMs: number;
  intervalId?: ReturnType<typeof setInterval>;
}

const scheduledNotifications = new Map<string, ScheduledNotification>();

// Initialize notifications (no setup needed for local notifications)
export const initializeNotifications = () => {
  console.log('Local notification system initialized');
};

// Schedule a repeating local notification for a task
export const scheduleTaskNotification = (task: Task, frequencyMs: number) => {
  // Cancel any existing notification for this task first
  cancelTaskNotification(task.id);

  if (task.completed || !frequencyMs) {
    return;
  }

  // Show initial notification
  Alert.alert('📌 Task Reminder', task.title, [
    {
      text: 'Dismiss',
      onPress: () => console.log('Notification dismissed'),
    },
    {
      text: 'Mark Done',
      onPress: () => console.log('Task marked as done'),
    },
  ]);

  // Schedule repeating notifications
  const intervalId = setInterval(() => {
    // Show the notification
    Alert.alert('📌 Task Reminder', task.title, [
      {
        text: 'Dismiss',
        onPress: () => console.log('Notification dismissed'),
      },
      {
        text: 'Mark Done',
        onPress: () => console.log('Task marked as done'),
      },
    ]);
  }, frequencyMs);

  const notification: ScheduledNotification = {
    taskId: task.id,
    title: task.title,
    message: task.description || 'You have a pending task',
    intervalMs: frequencyMs,
    intervalId,
  };

  scheduledNotifications.set(task.id, notification);
};

// Cancel notification for a task
export const cancelTaskNotification = (taskId: string) => {
  const notification = scheduledNotifications.get(taskId);
  if (notification && notification.intervalId) {
    clearInterval(notification.intervalId);
  }
  scheduledNotifications.delete(taskId);
};

// Cancel all notifications
export const cancelAllNotifications = () => {
  for (const [, notification] of scheduledNotifications) {
    if (notification.intervalId) {
      clearInterval(notification.intervalId);
    }
  }
  scheduledNotifications.clear();
};

// Helper to convert time strings to milliseconds
export const frequencyToMs = (
  value: number,
  unit: 'minutes' | 'hours' | 'days',
): number => {
  const multipliers = {
    minutes: 60 * 1000,
    hours: 60 * 60 * 1000,
    days: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
};

// Helper to convert milliseconds back to time string
export const msToFrequency = (
  ms: number,
): { value: number; unit: 'minutes' | 'hours' | 'days' } => {
  if (ms % (24 * 60 * 60 * 1000) === 0) {
    return { value: ms / (24 * 60 * 60 * 1000), unit: 'days' };
  }
  if (ms % (60 * 60 * 1000) === 0) {
    return { value: ms / (60 * 60 * 1000), unit: 'hours' };
  }
  return { value: ms / (60 * 1000), unit: 'minutes' };
};
