import React, { createContext, useReducer, useEffect, ReactNode } from 'react';
import { v4 as uuid } from 'uuid';
import { Note, NoteAction, NotePayload } from '../types';
import { storage } from '../utils/storage';

interface NoteContextType {
  notes: Note[];
  addNote: (title: string, content: string) => void;
  updateNote: (id: string, title: string, content: string) => void;
  deleteNote: (id: string) => void;
  getNote: (id: string) => Note | undefined;
  isLoading: boolean;
}

export const NoteContext = createContext<NoteContextType | undefined>(
  undefined,
);

const noteReducer = (state: Note[], action: NoteAction): Note[] => {
  switch (action.type) {
    case 'ADD_NOTE': {
      const newNote = action.payload as Note;
      return [newNote, ...state];
    }
    case 'UPDATE_NOTE': {
      const updates = action.payload as Partial<Note>;
      return state.map(note =>
        note.id === updates.id ? { ...note, ...updates } : note,
      );
    }
    case 'DELETE_NOTE': {
      const id = action.payload as string;
      return state.filter(note => note.id !== id);
    }
    case 'SET_NOTES': {
      return action.payload as Note[];
    }
    case 'LOAD_NOTES': {
      return action.payload as Note[];
    }
    default:
      return state;
  }
};

interface NoteProviderProps {
  children: ReactNode;
}

export const NoteProvider = ({ children }: NoteProviderProps) => {
  const [notes, dispatch] = useReducer(noteReducer, []);
  const [isLoading, setIsLoading] = React.useState(true);

  // Load notes from storage on mount
  useEffect(() => {
    const loadNotes = async () => {
      const savedNotes = await storage.getNotes();
      dispatch({ type: 'LOAD_NOTES', payload: savedNotes });
      setIsLoading(false);
    };
    loadNotes();
  }, []);

  // Save notes to storage whenever they change
  useEffect(() => {
    if (!isLoading) {
      storage.saveNotes(notes);
    }
  }, [notes, isLoading]);

  const addNote = (title: string, content: string) => {
    const newNote: Note = {
      id: uuid(),
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_NOTE', payload: newNote });
  };

  const updateNote = (id: string, title: string, content: string) => {
    const note: NotePayload = {
      id,
      title,
      content,
      updatedAt: new Date().toISOString(),
    };
    dispatch({ type: 'UPDATE_NOTE', payload: note });
  };

  const deleteNote = (id: string) => {
    dispatch({ type: 'DELETE_NOTE', payload: id });
  };

  const getNote = (id: string): Note | undefined => {
    return notes.find(note => note.id === id);
  };

  return (
    <NoteContext.Provider
      value={{
        notes,
        addNote,
        updateNote,
        deleteNote,
        getNote,
        isLoading,
      }}
    >
      {children}
    </NoteContext.Provider>
  );
};

export const useNote = () => {
  const context = React.useContext(NoteContext);
  if (!context) {
    throw new Error('useNote must be used within a NoteProvider');
  }
  return context;
};
