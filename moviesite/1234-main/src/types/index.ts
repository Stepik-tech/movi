// User Types
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  avatar?: string;
  favorites: string[];
  watchHistory: WatchHistoryItem[];
  createdAt: string;
}

export interface WatchHistoryItem {
  contentId: string;
  type: 'movie' | 'series';
  episodeId?: string;
  progress: number;
  watchedAt: string;
}

// Content Types
export type ContentType = 'movie' | 'series';

export interface Content {
  id: string;
  type: ContentType;
  title: string;
  originalTitle?: string;
  description: string;
  shortDescription?: string;
  year: number;
  genre: string[];
  rating: number;
  ratingCount: number;
  duration?: number; // in minutes for movies
  episodes?: Episode[]; // for series
  seasons?: number;
  poster: string;
  backdrop: string;
  trailerUrl?: string;
  videoUrl: string;
  director: string[];
  cast: string[];
  country: string;
  ageRating: string;
  releaseDate: string;
  likes: number;
  dislikes: number;
}

export interface Episode {
  id: string;
  season: number;
  episode: number;
  title: string;
  description: string;
  duration: number;
  poster: string;
  videoUrl: string;
  releaseDate: string;
}

export interface Comment {
  id: string;
  contentId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  likes: number;
  dislikes: number;
  createdAt: string;
}

// Genre Types
export interface Genre {
  id: string;
  name: string;
  nameRu: string;
  type: ContentType;
  icon: string;
}

// Filter Types
export interface FilterOptions {
  year?: number;
  genre?: string;
  rating?: number;
  sortBy: 'rating' | 'year' | 'popularity' | 'newest';
}

// App State
export interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
}
