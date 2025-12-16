import React, { createContext, useReducer, useEffect, ReactNode } from 'react';
import { v4 as uuid } from 'uuid';
import { Project, ProjectAction, ProjectPayload } from '../types';
import { storage } from '../utils/storage';

interface ProjectContextType {
  projects: Project[];
  addProject: (name: string, description?: string) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => Project | undefined;
  isLoading: boolean;
}

export const ProjectContext = createContext<ProjectContextType | undefined>(
  undefined,
);

const projectReducer = (state: Project[], action: ProjectAction): Project[] => {
  switch (action.type) {
    case 'ADD_PROJECT': {
      const newProject = action.payload as Project;
      return [newProject, ...state];
    }
    case 'UPDATE_PROJECT': {
      const updates = action.payload as Partial<Project>;
      return state.map(project =>
        project.id === updates.id ? { ...project, ...updates } : project,
      );
    }
    case 'DELETE_PROJECT': {
      const id = action.payload as string;
      return state.filter(project => project.id !== id);
    }
    case 'SET_PROJECTS': {
      return action.payload as Project[];
    }
    case 'LOAD_PROJECTS': {
      return action.payload as Project[];
    }
    default:
      return state;
  }
};

interface ProjectProviderProps {
  children: ReactNode;
}

export const ProjectProvider = ({ children }: ProjectProviderProps) => {
  const [projects, dispatch] = useReducer(projectReducer, []);
  const [isLoading, setIsLoading] = React.useState(true);

  // Load projects from storage on mount
  useEffect(() => {
    const loadProjects = async () => {
      const savedProjects = await storage.getProjects();
      dispatch({ type: 'LOAD_PROJECTS', payload: savedProjects });
      setIsLoading(false);
    };
    loadProjects();
  }, []);

  // Save projects to storage whenever they change
  useEffect(() => {
    if (!isLoading) {
      storage.saveProjects(projects);
    }
  }, [projects, isLoading]);

  const addProject = (name: string, description?: string) => {
    const newProject: Project = {
      id: uuid(),
      name,
      description,
      createdAt: new Date().toISOString(),
      status: 'active',
    };
    dispatch({ type: 'ADD_PROJECT', payload: newProject });
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    dispatch({
      type: 'UPDATE_PROJECT',
      payload: { ...updates, id } as ProjectPayload,
    });
  };

  const deleteProject = (id: string) => {
    dispatch({ type: 'DELETE_PROJECT', payload: id });
  };

  const getProject = (id: string): Project | undefined => {
    return projects.find(project => project.id === id);
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        addProject,
        updateProject,
        deleteProject,
        getProject,
        isLoading,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = React.useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
