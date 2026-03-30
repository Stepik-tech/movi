import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, Comment, WatchHistoryItem } from '@/types';

// Actions
interface AppAction {
  type: string;
  payload?: any;
}

interface AppState {
  currentUser: User | null;
  users: User[];
  comments: Comment[];
  isAuthenticated: boolean;
}

const initialState: AppState = {
  currentUser: null,
  users: [],
  comments: [],
  isAuthenticated: false,
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_CURRENT_USER':
      return { 
        ...state, 
        currentUser: action.payload, 
        isAuthenticated: !!action.payload 
      };
    case 'LOGOUT':
      return { 
        ...state, 
        currentUser: null, 
        isAuthenticated: false 
      };
    case 'REGISTER_USER':
      return { 
        ...state, 
        users: [...state.users, action.payload] 
      };
    case 'UPDATE_USER':
      return {
        ...state,
        users: state.users.map(u => u.id === action.payload.id ? action.payload : u),
        currentUser: state.currentUser?.id === action.payload.id ? action.payload : state.currentUser,
      };
    case 'ADD_TO_FAVORITES':
      if (!state.currentUser) return state;
      const updatedFavorites = [...state.currentUser.favorites, action.payload];
      const userWithNewFavorite = { ...state.currentUser, favorites: updatedFavorites };
      return {
        ...state,
        currentUser: userWithNewFavorite,
        users: state.users.map(u => u.id === state.currentUser!.id ? userWithNewFavorite : u),
      };
    case 'REMOVE_FROM_FAVORITES':
      if (!state.currentUser) return state;
      const filteredFavorites = state.currentUser.favorites.filter(id => id !== action.payload);
      const userWithoutFavorite = { ...state.currentUser, favorites: filteredFavorites };
      return {
        ...state,
        currentUser: userWithoutFavorite,
        users: state.users.map(u => u.id === state.currentUser!.id ? userWithoutFavorite : u),
      };
    case 'ADD_TO_WATCH_HISTORY':
      if (!state.currentUser) return state;
      const newHistoryItem = action.payload;
      const existingHistory = state.currentUser.watchHistory.filter(
        item => !(item.contentId === newHistoryItem.contentId && item.episodeId === newHistoryItem.episodeId)
      );
      const updatedHistory = [newHistoryItem, ...existingHistory];
      const userWithNewHistory = { ...state.currentUser, watchHistory: updatedHistory };
      return {
        ...state,
        currentUser: userWithNewHistory,
        users: state.users.map(u => u.id === state.currentUser!.id ? userWithNewHistory : u),
      };
    case 'ADD_COMMENT':
      return {
        ...state,
        comments: [action.payload, ...state.comments],
      };
    case 'SET_COMMENTS':
      return {
        ...state,
        comments: action.payload,
      };
    case 'LIKE_COMMENT':
      return {
        ...state,
        comments: state.comments.map(c => 
          c.id === action.payload ? { ...c, likes: c.likes + 1 } : c
        ),
      };
    case 'DISLIKE_COMMENT':
      return {
        ...state,
        comments: state.comments.map(c => 
          c.id === action.payload ? { ...c, dislikes: c.dislikes + 1 } : c
        ),
      };
    default:
      return state;
  }
}

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helper functions
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  addToFavorites: (contentId: string) => void;
  removeFromFavorites: (contentId: string) => void;
  isInFavorites: (contentId: string) => boolean;
  addToWatchHistory: (contentId: string, type: 'movie' | 'series', episodeId?: string, progress?: number) => void;
  addComment: (contentId: string, text: string) => void;
  likeComment: (commentId: string) => void;
  dislikeComment: (commentId: string) => void;
  updateUserProfile: (updates: Partial<User>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('cinestream_data');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.users) dispatch({ type: 'REGISTER_USER', payload: parsed.users });
        if (parsed.comments) dispatch({ type: 'SET_COMMENTS', payload: parsed.comments });
        if (parsed.currentUser) {
          dispatch({ type: 'SET_CURRENT_USER', payload: parsed.currentUser });
        }
      } catch (e) {
        console.error('Failed to load saved data', e);
      }
    }
  }, []);

  // Save data to localStorage on changes
  useEffect(() => {
    localStorage.setItem('cinestream_data', JSON.stringify({
      users: state.users,
      comments: state.comments,
      currentUser: state.currentUser,
    }));
  }, [state.users, state.comments, state.currentUser]);

  // Helper functions
  const login = async (email: string, password: string): Promise<boolean> => {
    const user = state.users.find(u => u.email === email && u.password === password);
    if (user) {
      dispatch({ type: 'SET_CURRENT_USER', payload: user });
      return true;
    }
    return false;
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    const existingUser = state.users.find(u => u.email === email);
    if (existingUser) {
      return false;
    }

    const newUser: User = {
      id: Date.now().toString(),
      email,
      password,
      name,
      favorites: [],
      watchHistory: [],
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: 'REGISTER_USER', payload: newUser });
    dispatch({ type: 'SET_CURRENT_USER', payload: newUser });
    return true;
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const addToFavorites = (contentId: string) => {
    if (state.currentUser && !state.currentUser.favorites.includes(contentId)) {
      dispatch({ type: 'ADD_TO_FAVORITES', payload: contentId });
    }
  };

  const removeFromFavorites = (contentId: string) => {
    if (state.currentUser) {
      dispatch({ type: 'REMOVE_FROM_FAVORITES', payload: contentId });
    }
  };

  const isInFavorites = (contentId: string): boolean => {
    return state.currentUser?.favorites.includes(contentId) || false;
  };

  const addToWatchHistory = (contentId: string, type: 'movie' | 'series', episodeId?: string, progress: number = 0) => {
    if (state.currentUser) {
      const historyItem: WatchHistoryItem = {
        contentId,
        type,
        episodeId,
        progress,
        watchedAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_TO_WATCH_HISTORY', payload: historyItem });
    }
  };

  const addComment = (contentId: string, text: string) => {
    if (state.currentUser) {
      const newComment: Comment = {
        id: Date.now().toString(),
        contentId,
        userId: state.currentUser.id,
        userName: state.currentUser.name,
        userAvatar: state.currentUser.avatar,
        text,
        likes: 0,
        dislikes: 0,
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_COMMENT', payload: newComment });
    }
  };

  const likeComment = (commentId: string) => {
    dispatch({ type: 'LIKE_COMMENT', payload: commentId });
  };

  const dislikeComment = (commentId: string) => {
    dispatch({ type: 'DISLIKE_COMMENT', payload: commentId });
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (state.currentUser) {
      const updatedUser = { ...state.currentUser, ...updates };
      dispatch({ type: 'UPDATE_USER', payload: updatedUser });
    }
  };

  const value: AppContextType = {
    state,
    dispatch,
    login,
    register,
    logout,
    addToFavorites,
    removeFromFavorites,
    isInFavorites,
    addToWatchHistory,
    addComment,
    likeComment,
    dislikeComment,
    updateUserProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Hook
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
