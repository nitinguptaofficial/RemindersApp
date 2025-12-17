import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, {
  TimestampTrigger,
  TriggerType,
  EventType,
  RepeatFrequency,
} from '@notifee/react-native';
import { Task } from '../types';

// Notification system using Notifee - works even when app is closed
// Notifee provides native push notifications for both iOS and Android

interface ScheduledNotification {
  taskId: string;
  title: string;
  message: string;
  intervalMs: number;
  notificationId?: string;
  nextNotificationTime?: number;
}

const scheduledNotifications = new Map<string, ScheduledNotification>();
const STORAGE_KEY = 'scheduled_notifications';

// Create notification channel (Android)
async function createNotificationChannel() {
  try {
    await notifee.createChannel({
      id: 'reminders',
      name: 'Task Reminders',
      description: 'Notifications for task reminders',
      importance: 4, // High importance
      sound: 'default',
      vibration: true,
      lights: true,
    });
    console.log('Notification channel created');
  } catch (error) {
    console.warn('Failed to create notification channel:', error);
  }
}

// Request notification permissions
export const requestNotificationPermissions = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'ios') {
      const authStatus = await notifee.requestPermission();
      console.log('iOS notification permission status:', authStatus);
      return authStatus.authorizationStatus >= 1; // 1 = authorized
    } else {
      // Android 12+ requires runtime permission
      const permissions = await notifee.requestPermission();
      console.log('Android notification permission status:', permissions);
      return permissions.authorizationStatus >= 1;
    }
  } catch (error) {
    console.warn('Failed to request notification permissions:', error);
    return false;
  }
};

// Check notification permissions
export const checkNotificationPermissions = async (): Promise<boolean> => {
  try {
    const settings = await notifee.getNotificationSettings();
    console.log('Notification settings:', settings);
    return settings.authorizationStatus >= 1; // 1 = authorized
  } catch (error) {
    console.warn('Failed to check notification permissions:', error);
    return false;
  }
};

// Setup foreground event handlers
// NOTE: onBackgroundEvent is already registered in index.js (top-level)
export const setupForegroundEventHandlers = async () => {
  try {
    // Handle foreground notifications only
    notifee.onForegroundEvent(({ type, detail }) => {
      console.log('Foreground notification event:', type, detail);
      if (type === EventType.PRESS) {
        console.log(
          'User opened notification in foreground:',
          detail.notification,
        );
      } else if (type === EventType.ACTION_PRESS) {
        console.log('User pressed action in foreground:', detail.pressAction);
      }
    });

    console.log('Foreground event handlers setup complete');
  } catch (error) {
    console.warn('Failed to setup foreground event handlers:', error);
  }
};

// Initialize notifications - restore from storage
export const initializeNotifications = async () => {
  try {
    // Create notification channel first
    await createNotificationChannel();

    // Setup foreground event handlers (background handler is in index.js)
    await setupForegroundEventHandlers();

    // Check and request permissions if needed
    const hasPermission = await checkNotificationPermissions();
    if (!hasPermission) {
      console.log('Notification permissions not granted, requesting...');
      await requestNotificationPermissions();
    }

    console.log('Notification system initialized with Notifee');
  } catch (error) {
    console.warn('Failed to initialize notifications:', error);
  }
};

// Schedule a notification for a task using timestamp trigger
// This gives true custom interval support
export const scheduleTaskNotification = (task: Task, frequencyMs: number) => {
  try {
    // Cancel any existing notification for this task first
    cancelTaskNotification(task.id);

    if (task.completed || !frequencyMs) {
      return;
    }

    const now = Date.now();
    const nextTime = now + frequencyMs;

    // Schedule only ONE notification at the calculated time
    // When it fires, the background handler in index.js will handle it
    scheduleNotificationAtTime(
      task.id,
      task.title,
      task.description || 'Task reminder',
      nextTime,
    );

    const notification: ScheduledNotification = {
      taskId: task.id,
      title: task.title,
      message: task.description || 'You have a pending task',
      intervalMs: frequencyMs,
      nextNotificationTime: nextTime,
    };

    scheduledNotifications.set(task.id, notification);
    saveScheduledNotifications();

    console.log(
      `Scheduled notification for task ${task.id} at ${new Date(
        nextTime,
      ).toISOString()}`,
    );
  } catch (error) {
    console.error('Failed to schedule task notification:', error);
  }
};

// Schedule notification at specific timestamp (no repeating)
async function scheduleNotificationAtTime(
  taskId: string,
  title: string,
  message: string,
  timestamp: number,
) {
  try {
    // Use simple timestamp trigger (no repeat)
    // For custom intervals, the background handler in index.js will schedule the next one
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: timestamp,
    };

    const notificationId = `task_${taskId}`;

    await notifee.createTriggerNotification(
      {
        id: notificationId,
        title: '📌 ' + title,
        body: message,
        data: {
          taskId: taskId,
        },
        android: {
          channelId: 'reminders',
          pressAction: {
            id: 'default',
          },
          // Ensure notification works in background
          localOnly: false,
          autoCancel: true,
          smallIcon: 'ic_launcher',
        },
        ios: {
          sound: 'default',
          // Removed critical: true (requires Apple entitlement)
        },
      },
      trigger,
    );

    // Store the notification ID for later cancellation
    const notification = scheduledNotifications.get(taskId);
    if (notification) {
      notification.notificationId = notificationId;
    }

    console.log(
      `Created notification for task ${taskId} at ${new Date(
        timestamp,
      ).toISOString()}`,
    );
  } catch (error) {
    console.warn('Error scheduling notification:', error);
  }
}

// Save scheduled notifications to storage for persistence
export const saveScheduledNotifications = async () => {
  try {
    const notifications = Array.from(scheduledNotifications.values()).map(
      n => ({
        taskId: n.taskId,
        title: n.title,
        message: n.message,
        intervalMs: n.intervalMs,
        nextNotificationTime: n.nextNotificationTime,
      }),
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch (error) {
    console.warn('Failed to save notifications to storage:', error);
  }
};

// Cancel notification for a task
export const cancelTaskNotification = (taskId: string) => {
  try {
    const notification = scheduledNotifications.get(taskId);
    if (notification) {
      // Cancel the scheduled notification
      notifee.cancelNotification(`task_${taskId}`).catch(error => {
        console.warn('Error cancelling notification:', error);
      });

      scheduledNotifications.delete(taskId);
      saveScheduledNotifications();
      console.log(`Cancelled notification for task ${taskId}`);
    }
  } catch (error) {
    console.warn('Error cancelling notification:', error);
  }
};

// Cancel all notifications
export const cancelAllNotifications = () => {
  try {
    for (const [taskId] of scheduledNotifications) {
      notifee.cancelNotification(`task_${taskId}`).catch(error => {
        console.warn('Error cancelling notification:', error);
      });
    }
    scheduledNotifications.clear();
    saveScheduledNotifications();
    console.log('Cancelled all notifications');
  } catch (error) {
    console.warn('Error cancelling all notifications:', error);
  }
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
