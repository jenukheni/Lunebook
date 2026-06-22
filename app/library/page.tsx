"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, BookOpen } from "lucide-react";
import { getFavoriteBooks } from "@/lib/firestore";
import { useAppStore } from "@/lib/store";
import { BookCard, BookCardSkeleton } from "@/components/book-card";
import type { Book } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function LibraryPage() {
  const { user, isLoadingAuth } = useAppStore();
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (!user) {
      router.push("/login");
      return;
    }
    getFavoriteBooks(user.uid)
      .then(setBooks)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user, isLoadingAuth, router]);

  // Reload when favorites change
  const { favorites } = useAppStore();
  useEffect(() => {
    if (!user) return;
    getFavoriteBooks(user.uid)
      .then(setBooks)
      .catch(console.error);
  }, [favorites, user]);

  if (isLoadingAuth || (loading && user)) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="mb-8 h-8 w-48 bg-muted rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {Array.from({ length: 5 }).map((_, i) => <BookCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-red-500/10 rounded-xl">
          <Heart className="w-6 h-6 text-red-500 fill-red-500" />
        </div>
        <div>
          <h1 className="text-3xl font-heading font-bold">My Favorites</h1>
          <p className="text-muted-foreground text-sm">
            {books.length} book{books.length !== 1 ? "s" : ""} saved
          </p>
        </div>
      </div>

      {books.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-32 space-y-4 text-center"
        >
          <div className="p-6 bg-muted rounded-3xl">
            <BookOpen className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-heading font-bold">No favorites yet</h2>
          <p className="text-muted-foreground max-w-xs">
            Browse books and tap the heart icon to save them here for easy access.
          </p>
          <Button onClick={() => router.push("/discover")} className="rounded-xl mt-2">
            Discover Books
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {books.map((book, i) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <BookCard book={book} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
