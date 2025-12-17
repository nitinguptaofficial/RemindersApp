import React, { useEffect } from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-get-random-values';
import { TaskProvider } from './src/contexts/TaskContext';
import { ProjectProvider } from './src/contexts/ProjectContext';
import { NoteProvider } from './src/contexts/NoteContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initializeNotifications } from './src/utils/notifications';
import 'react-native-gesture-handler';

function App() {
  useEffect(() => {
    // Initialize notification system on app startup
    // This creates the notification channel and sets up foreground handlers
    // Permission will be requested later when user creates their first reminder
    const init = async () => {
      try {
        await initializeNotifications();
        console.log('Notification system initialized');
      } catch (error) {
        console.warn('Failed to initialize notifications:', error);
      }
    };
    init();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <TaskProvider>
        <ProjectProvider>
          <NoteProvider>
            <RootNavigator />
          </NoteProvider>
        </ProjectProvider>
      </TaskProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
