import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  query,
  orderBy,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { Book, UserProfile, Feedback, UserRole } from "./types";

// ─── Books ────────────────────────────────────────────────────────────────────

/** Returns only PUBLISHED books — for the public Discover page */
export async function getBooks(): Promise<Book[]> {
  const snap = await getDocs(
    query(
      collection(db, "books"),
      where("published", "==", true)
      // Removed orderBy("createdAt", "desc") to avoid requiring a composite index in Firestore
    )
  );
  const books = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Book));
  return books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/** Returns ALL books (published + drafts) — admin only */
export async function getAllBooks(): Promise<Book[]> {
  const snap = await getDocs(
    query(collection(db, "books"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Book));
}

export async function getBook(id: string): Promise<Book | null> {
  const snap = await getDoc(doc(db, "books", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Book;
}

export async function addBook(
  data: Omit<Book, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, "books"), {
    ...data,
    published: data.published ?? false,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function updateBook(
  id: string,
  data: Partial<Omit<Book, "id">>
): Promise<void> {
  await updateDoc(doc(db, "books", id), data);
}

export async function deleteBook(id: string): Promise<void> {
  await deleteDoc(doc(db, "books", id));
}

export async function publishBook(id: string): Promise<void> {
  await updateDoc(doc(db, "books", id), { published: true });
}

export async function unpublishBook(id: string): Promise<void> {
  await updateDoc(doc(db, "books", id), { published: false });
}

export async function getBooksByCategory(category: string): Promise<Book[]> {
  const snap = await getDocs(
    query(
      collection(db, "books"),
      where("category", "==", category),
      where("published", "==", true)
    )
  );
  const books = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Book));
  return books.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as UserProfile;
}

export async function createUserProfile(
  uid: string,
  data: { name: string; email: string; role?: UserRole }
): Promise<void> {
  await setDoc(
    doc(db, "users", uid),
    {
      name: data.name,
      email: data.email,
      role: data.role ?? "user",
      favorites: [],
      createdAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserProfile));
}

// ─── Favorites ────────────────────────────────────────────────────────────────

export async function toggleFavorite(
  uid: string,
  bookId: string,
  isFavorite: boolean
): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    favorites: isFavorite ? arrayRemove(bookId) : arrayUnion(bookId),
  });
}

export async function getFavoriteBooks(uid: string): Promise<Book[]> {
  const profile = await getUserProfile(uid);
  if (!profile || profile.favorites.length === 0) return [];

  const chunks: string[][] = [];
  for (let i = 0; i < profile.favorites.length; i += 10) {
    chunks.push(profile.favorites.slice(i, i + 10));
  }

  const results: Book[] = [];
  for (const chunk of chunks) {
    const snap = await getDocs(
      query(collection(db, "books"), where("__name__", "in", chunk))
    );
    snap.docs.forEach((d) => results.push({ id: d.id, ...d.data() } as Book));
  }
  return results;
}

// ─── Feedback ─────────────────────────────────────────────────────────────────

export async function submitFeedback(
  userId: string,
  userEmail: string,
  message: string
): Promise<void> {
  await addDoc(collection(db, "feedback"), {
    userId,
    userEmail,
    message,
    timestamp: new Date().toISOString(),
  });
}

export async function getAllFeedback(): Promise<Feedback[]> {
  const snap = await getDocs(
    query(collection(db, "feedback"), orderBy("timestamp", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Feedback));
}
