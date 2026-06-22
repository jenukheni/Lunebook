import { create } from "zustand";
import type { UserRole } from "./types";

interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface AppState {
  // Auth
  user: User | null;
  setUser: (user: User | null) => void;
  isLoadingAuth: boolean;
  setIsLoadingAuth: (isLoading: boolean) => void;

  // Role
  role: UserRole | null;
  setRole: (role: UserRole | null) => void;

  // Favorites
  favorites: string[];
  setFavorites: (favorites: string[]) => void;
  toggleFavoriteLocal: (bookId: string) => void;

  // Reader
  currentBook: unknown | null;
  setCurrentBook: (book: unknown | null) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  setUser: (user) => set({ user }),
  isLoadingAuth: true,
  setIsLoadingAuth: (isLoading) => set({ isLoadingAuth: isLoading }),

  role: null,
  setRole: (role) => set({ role }),

  favorites: [],
  setFavorites: (favorites) => set({ favorites }),
  toggleFavoriteLocal: (bookId) => {
    const current = get().favorites;
    const next = current.includes(bookId)
      ? current.filter((id) => id !== bookId)
      : [...current, bookId];
    set({ favorites: next });
  },

  currentBook: null,
  setCurrentBook: (book) => set({ currentBook: book }),
}));
