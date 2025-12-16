import React, { createContext, useReducer, useEffect, ReactNode } from 'react';
import { v4 as uuid } from 'uuid';
import {
  Task,
  GeneralTask,
  ProjectTask,
  TaskAction,
  TaskPayload,
  isProjectTask,
} from '../types';
import { storage } from '../utils/storage';

interface TaskContextType {
  tasks: Task[];
  addTask: (
    title: string,
    description?: string,
    dueDate?: string,
    projectId?: string,
  ) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  getTasksByProject: (projectId: string) => ProjectTask[];
  getGeneralTasks: () => GeneralTask[];
  isLoading: boolean;
}

export const TaskContext = createContext<TaskContextType | undefined>(
  undefined,
);

const taskReducer = (state: Task[], action: TaskAction): Task[] => {
  switch (action.type) {
    case 'ADD_TASK': {
      const newTask = action.payload as Task;
      return [newTask, ...state];
    }
    case 'UPDATE_TASK': {
      const updates = action.payload as Partial<Task>;
      return state.map(task =>
        task.id === updates.id ? { ...task, ...updates } : task,
      );
    }
    case 'DELETE_TASK': {
      const id = action.payload as string;
      return state.filter(task => task.id !== id);
    }
    case 'TOGGLE_TASK': {
      const id = action.payload as string;
      return state.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      );
    }
    case 'SET_TASKS': {
      return action.payload as Task[];
    }
    case 'LOAD_TASKS': {
      return action.payload as Task[];
    }
    default:
      return state;
  }
};

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider = ({ children }: TaskProviderProps) => {
  const [tasks, dispatch] = useReducer(taskReducer, []);
  const [isLoading, setIsLoading] = React.useState(true);

  // Load tasks from storage on mount
  useEffect(() => {
    const loadTasks = async () => {
      const savedTasks = await storage.getTasks();
      dispatch({ type: 'LOAD_TASKS', payload: savedTasks });
      setIsLoading(false);
    };
    loadTasks();
  }, []);

  // Save tasks to storage whenever they change
  useEffect(() => {
    if (!isLoading) {
      storage.saveTasks(tasks);
    }
  }, [tasks, isLoading]);

  const addTask = (
    title: string,
    description?: string,
    dueDate?: string,
    projectId?: string,
  ) => {
    const newTask = projectId
      ? ({
          id: uuid(),
          title,
          description,
          completed: false,
          createdAt: new Date().toISOString(),
          dueDate,
          projectId,
        } as ProjectTask)
      : ({
          id: uuid(),
          title,
          description,
          completed: false,
          createdAt: new Date().toISOString(),
          dueDate,
        } as GeneralTask);

    dispatch({ type: 'ADD_TASK', payload: newTask });
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    dispatch({
      type: 'UPDATE_TASK',
      payload: { ...updates, id } as TaskPayload,
    });
  };

  const deleteTask = (id: string) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  };

  const toggleTask = (id: string) => {
    dispatch({ type: 'TOGGLE_TASK', payload: id });
  };

  const getTasksByProject = (projectId: string): ProjectTask[] => {
    return tasks.filter(
      task => isProjectTask(task) && task.projectId === projectId,
    ) as ProjectTask[];
  };

  const getGeneralTasks = (): GeneralTask[] => {
    return tasks.filter(task => !isProjectTask(task)) as GeneralTask[];
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
        getTasksByProject,
        getGeneralTasks,
        isLoading,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTask = () => {
  const context = React.useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};
