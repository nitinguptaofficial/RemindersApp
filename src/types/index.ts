// Task Types
export interface GeneralTask {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;
  dueDate?: string;
  notificationFrequency?: number; // in milliseconds (e.g., 7200000 for 2 hours)
  notificationEnabled?: boolean;
}

export interface ProjectTask extends GeneralTask {
  projectId: string;
}

export type Task = GeneralTask | ProjectTask;

// Project Type
export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  status: 'active' | 'planned' | 'completed';
}

// Note Type
export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// Context Actions
export type TaskPayload =
  | Task
  | Task[]
  | string
  | (Partial<Task> & { id: string });

export interface TaskAction {
  type:
    | 'ADD_TASK'
    | 'UPDATE_TASK'
    | 'DELETE_TASK'
    | 'TOGGLE_TASK'
    | 'SET_TASKS'
    | 'LOAD_TASKS';
  payload: TaskPayload;
}

export type ProjectPayload =
  | Project
  | Project[]
  | string
  | (Partial<Project> & { id: string });

export interface ProjectAction {
  type:
    | 'ADD_PROJECT'
    | 'UPDATE_PROJECT'
    | 'DELETE_PROJECT'
    | 'SET_PROJECTS'
    | 'LOAD_PROJECTS';
  payload: ProjectPayload;
}

export type NotePayload =
  | Note
  | Note[]
  | string
  | (Partial<Note> & { id: string });

export interface NoteAction {
  type: 'ADD_NOTE' | 'UPDATE_NOTE' | 'DELETE_NOTE' | 'SET_NOTES' | 'LOAD_NOTES';
  payload: NotePayload;
}

// Helper type guard
export function isProjectTask(task: Task): task is ProjectTask {
  return 'projectId' in task;
}

export function isGeneralTask(task: Task): task is GeneralTask {
  return !isProjectTask(task);
}
