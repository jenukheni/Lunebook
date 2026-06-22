export type UserRole = "admin" | "user";

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  coverImage: string; // Firebase Storage URL
  fileURL: string; // Firebase Storage URL to PDF
  description: string;
  published: boolean; // true = visible to users; false = draft (admin-only)
  createdAt: string; // ISO date string
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  favorites: string[]; // array of book IDs
  createdAt: string;
}

export interface Feedback {
  id: string;
  userId: string;
  userEmail?: string;
  message: string;
  timestamp: string; // ISO date string
}

export const BOOK_CATEGORIES = [
  "Fiction",
  "Non-Fiction",
  "Technology",
  "Science",
  "History",
  "Education",
  "Biography",
  "Philosophy",
  "Mystery",
  "Romance",
  "Fantasy",
  "Self-Help",
  "Other",
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];
