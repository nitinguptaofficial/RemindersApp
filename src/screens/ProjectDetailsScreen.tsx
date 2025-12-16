import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  SectionList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTask } from '../contexts/TaskContext';
import { useProject } from '../contexts/ProjectContext';
import { TaskItem } from '../components/TaskItem';
import { AddTaskModal } from '../components/AddTaskModal';
import { NotificationSettingsModal } from '../components/NotificationSettingsModal';
import {
  scheduleTaskNotification,
  cancelTaskNotification,
} from '../utils/notifications';

type ProjectDetailsRoute = any;

export const ProjectDetailsScreen = () => {
  const route = useRoute<ProjectDetailsRoute>();
  const navigation = useNavigation<any>();
  const { projectId } = route.params;
  const { getTasksByProject, deleteTask, toggleTask, updateTask } = useTask();
  const { getProject } = useProject();
  const [modalVisible, setModalVisible] = useState(false);
  const [notificationModalVisible, setNotificationModalVisible] =
    useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const project = getProject(projectId);
  const tasks = getTasksByProject(projectId);
  const completedTasks = tasks.filter(t => t.completed);
  const progress =
    tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;

  if (!project) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Project not found</Text>
          <TouchableOpacity
            style={styles.backButtonContainer}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleAddTask = (
    title: string,
    description?: string,
    dueDate?: string,
  ) => {
    // This will be handled by context - we need to pass projectId
    // For now, we'll need to add this to the TaskContext
    Alert.alert('Add Task to Project', 'Task will be added to this project');
  };

  const handleNotificationSettings = (
    taskId: string,
    currentFrequency?: number,
  ) => {
    setSelectedTaskId(taskId);
    setNotificationModalVisible(true);
  };

  const handleSaveNotification = (frequencyMs: number | undefined) => {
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
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButtonContainer}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.projectName}>{project.name}</Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  project.status === 'active'
                    ? '#4CAF50'
                    : project.status === 'planned'
                    ? '#2196F3'
                    : '#9C27B0',
              },
            ]}
          >
            <Text style={styles.statusText}>{project.status}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Task</Text>
        </TouchableOpacity>
      </View>

      {project.description && (
        <View style={styles.descriptionContainer}>
          <Text style={styles.description}>{project.description}</Text>
        </View>
      )}

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {completedTasks.length}/{tasks.length} tasks completed
        </Text>
      </View>

      {tasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tasks in this project</Text>
          <Text style={styles.emptySubtext}>
            Tap "+ Task" to add your first task
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {tasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => toggleTask(task.id)}
              onDelete={() => deleteTask(task.id)}
              onNotificationSettings={() =>
                handleNotificationSettings(task.id, task.notificationFrequency)
              }
            />
          ))}
          <View style={styles.bottomSpacing} />
        </ScrollView>
      )}

      <AddTaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddTask}
      />

      <NotificationSettingsModal
        visible={notificationModalVisible}
        onClose={() => setNotificationModalVisible(false)}
        onSave={handleSaveNotification}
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
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButtonContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 12,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  descriptionContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  description: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  progressContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    marginBottom: 20,
  },
  bottomSpacing: {
    height: 20,
  },
});
