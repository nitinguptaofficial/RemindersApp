/**
 * @format
 */

import { AppRegistry } from 'react-native';
import notifee, { EventType, TriggerType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from './App';
import { name as appName } from './app.json';

const STORAGE_KEY = 'scheduled_notifications';

// Helper: Retrieve task interval from persistent storage
async function getTaskInterval(taskId) {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const list = JSON.parse(raw);
    return list.find(n => n.taskId === taskId);
  } catch (error) {
    console.warn('Failed to get task interval from storage:', error);
    return null;
  }
}

// CRITICAL: Register background event handler at top-level (before app renders)
// This must be outside any function and registered immediately
notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('Background notification event:', type, detail);

  if (type === EventType.PRESS) {
    console.log(
      'User opened notification from background:',
      detail.notification,
    );
    // Handle notification press in background (e.g., deep link)
  } else if (type === EventType.ACTION_PRESS) {
    console.log('User pressed action:', detail.pressAction);
  } else if (type === EventType.DELIVERED) {
    console.log('Notification delivered:', detail.notification?.id);

    // 🔄 CRITICAL: Schedule the NEXT notification for repeating reminders
    const data = detail.notification?.data;
    if (!data?.taskId) {
      console.log('No taskId in notification data');
      return;
    }

    try {
      // Get the task interval from storage
      const taskData = await getTaskInterval(data.taskId);
      if (!taskData) {
        console.log(
          `No stored interval found for task ${data.taskId}, stopping repeat`,
        );
        return;
      }

      // Calculate next notification time
      const nextTime = Date.now() + taskData.intervalMs;

      console.log(
        `Scheduling next notification for task ${data.taskId} at ${new Date(
          nextTime,
        ).toISOString()}`,
      );

      // Schedule the next notification with same configuration
      await notifee.createTriggerNotification(
        {
          id: `task_${data.taskId}`,
          title: detail.notification?.title || '📌 Reminder',
          body: detail.notification?.body || 'Task reminder',
          data: { taskId: data.taskId },
          android: {
            channelId: 'reminders',
            pressAction: {
              id: 'default',
            },
            localOnly: false,
            autoCancel: true,
            smallIcon: 'ic_launcher',
          },
          ios: {
            sound: 'default',
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: nextTime,
        },
      );

      console.log(
        `Successfully scheduled next notification for task ${data.taskId}`,
      );
    } catch (error) {
      console.warn(
        `Failed to schedule next notification for task ${data.taskId}:`,
        error,
      );
    }
  }
});

AppRegistry.registerComponent(appName, () => App);
