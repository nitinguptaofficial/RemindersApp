import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Task } from '../types';
import { msToFrequency } from '../utils/notifications';

interface TaskItemProps {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  onNotificationSettings?: (frequencyMs: number | undefined) => void;
}

export const TaskItem = ({
  task,
  onToggle,
  onDelete,
  onNotificationSettings,
}: TaskItemProps) => {
  const formattedDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString()
    : null;

  const notificationLabel = task.notificationFrequency
    ? (() => {
        const freq = msToFrequency(task.notificationFrequency);
        const unit = freq.unit.slice(0, -1); // Remove 's' from "hours" -> "hour"
        return `🔔 Every ${freq.value} ${unit}`;
      })()
    : null;

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.checkBox} onPress={onToggle}>
        <View style={[styles.box, task.completed && styles.boxChecked]}>
          {task.completed && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, task.completed && styles.completedTitle]}>
          {task.title}
        </Text>
        {task.description && (
          <Text style={styles.description}>{task.description}</Text>
        )}
        {formattedDate && (
          <Text style={styles.dueDate}>Due: {formattedDate}</Text>
        )}
        {notificationLabel && (
          <TouchableOpacity
            onPress={() => onNotificationSettings?.(task.notificationFrequency)}
          >
            <Text style={styles.notificationLabel}>{notificationLabel}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.actions}>
        {onNotificationSettings && (
          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() => onNotificationSettings(task.notificationFrequency)}
          >
            <Text style={styles.notificationIcon}>🔔</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
          <Text style={styles.deleteIcon}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  checkBox: {
    marginRight: 12,
    paddingTop: 2,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  boxChecked: {
    backgroundColor: '#4CAF50',
  },
  checkMark: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  completedTitle: {
    color: '#999',
    textDecorationLine: 'line-through',
  },
  description: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  dueDate: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: '500',
    marginBottom: 4,
  },
  notificationLabel: {
    fontSize: 11,
    color: '#2196F3',
    fontWeight: '500',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  notificationButton: {
    padding: 6,
  },
  notificationIcon: {
    fontSize: 16,
  },
  deleteButton: {
    padding: 8,
  },
  deleteIcon: {
    fontSize: 18,
    color: '#F44336',
    fontWeight: '700',
  },
});
