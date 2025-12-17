import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTask } from '../contexts/TaskContext';
import { TaskItem } from '../components/TaskItem';
import { AddTaskModal } from '../components/AddTaskModal';
import { NotificationSettingsModal } from '../components/NotificationSettingsModal';
import {
  scheduleTaskNotification,
  cancelTaskNotification,
} from '../utils/notifications';
import { isGeneralTask } from '../types';

export const TasksScreen = () => {
  const { tasks, addTask, deleteTask, toggleTask, updateTask, isLoading } =
    useTask();
  const [modalVisible, setModalVisible] = useState(false);
  const [notificationModalVisible, setNotificationModalVisible] =
    useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const generalTasks = tasks.filter(isGeneralTask);
  const projectTasks = tasks.filter(task => !isGeneralTask(task));

  const sections = [
    {
      title: 'General Tasks',
      data: generalTasks,
      isEmpty: generalTasks.length === 0,
    },
    {
      title: 'Project Tasks',
      data: projectTasks,
      isEmpty: projectTasks.length === 0,
    },
  ];

  const handleAddTask = (
    title: string,
    description?: string,
    dueDate?: string,
  ) => {
    addTask(title, description, dueDate);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading tasks...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tasks</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Add Task</Text>
        </TouchableOpacity>
      </View>

      {tasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tasks yet</Text>
          <Text style={styles.emptySubtext}>
            Tap "Add Task" to create your first task
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item, index) => item.id + index}
          renderItem={({ item }) => (
            <TaskItem
              task={item}
              onToggle={() => {
                toggleTask(item.id);
                // Cancel notification when task is marked as done
                if (!item.completed && item.notificationFrequency) {
                  cancelTaskNotification(item.id);
                }
              }}
              onDelete={() => {
                deleteTask(item.id);
                // Cancel notification when task is deleted
                if (item.notificationFrequency) {
                  cancelTaskNotification(item.id);
                }
              }}
              onNotificationSettings={() => {
                setSelectedTaskId(item.id);
                setNotificationModalVisible(true);
              }}
            />
          )}
          renderSectionHeader={({ section: { title, isEmpty } }) => {
            if (isEmpty) return null;
            return (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{title}</Text>
              </View>
            );
          }}
          scrollEnabled={false}
        />
      )}

      <AddTaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddTask}
      />

      <NotificationSettingsModal
        visible={notificationModalVisible}
        onClose={() => setNotificationModalVisible(false)}
        onSave={frequencyMs => {
          if (selectedTaskId) {
            const task = tasks.find(t => t.id === selectedTaskId);
            if (task) {
              updateTask(selectedTaskId, {
                notificationFrequency: frequencyMs,
                notificationEnabled: !!frequencyMs,
              });

              if (frequencyMs) {
                scheduleTaskNotification(task, frequencyMs);
              } else {
                cancelTaskNotification(selectedTaskId);
              }
            }
          }
          setNotificationModalVisible(false);
          setSelectedTaskId(null);
        }}
        currentFrequency={
          selectedTaskId
            ? tasks.find(t => t.id === selectedTaskId)?.notificationFrequency
            : undefined
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  sectionHeader: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
  },
});
