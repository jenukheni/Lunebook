"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { BookCard, BookCardSkeleton } from "@/components/book-card";
import { getBooks } from "@/lib/firestore";
import type { Book } from "@/lib/types";
import { BOOK_CATEGORIES } from "@/lib/types";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function DiscoverPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    getBooks()
      .then(setBooks)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return books.filter((b) => {
      const matchesQuery =
        !query ||
        b.title.toLowerCase().includes(query.toLowerCase()) ||
        b.author.toLowerCase().includes(query.toLowerCase());
      const matchesCategory =
        activeCategory === "All" || b.category === activeCategory;
      return matchesQuery && matchesCategory;
    });
  }, [books, query, activeCategory]);

  const recentBooks = useMemo(() => books.slice(0, 6), [books]);
  const categories = ["All", ...BOOK_CATEGORIES];

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold font-heading">Discover</h1>
          <p className="text-muted-foreground">
            {loading ? "Loading books..." : `${books.length} books available`}
          </p>
        </div>
        <div className="w-full md:w-80 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by title or author..."
            className="pl-10 rounded-full bg-muted/50 border-transparent focus:border-primary"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border",
              activeCategory === cat
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-muted/50 text-muted-foreground border-transparent hover:border-primary/40 hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Recently Added */}
      {!query && activeCategory === "All" && recentBooks.length > 0 && !loading && (
        <section className="space-y-4">
          <h2 className="text-xl font-heading font-semibold">Recently Added</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentBooks.map((book, i) => (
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
        </section>
      )}

      {/* All / Filtered Results */}
      <section className="space-y-4">
        <h2 className="text-xl font-heading font-semibold">
          {query || activeCategory !== "All" ? "Results" : "All Books"}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {loading
            ? Array.from({ length: 10 }).map((_, i) => <BookCardSkeleton key={i} />)
            : filtered.map((book, i) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <BookCard book={book} />
                </motion.div>
              ))}
        </div>

        {!loading && filtered.length === 0 && (
          <div className="text-center py-24 space-y-3">
            <p className="text-4xl">📚</p>
            <p className="text-lg font-medium">No books found</p>
            <p className="text-muted-foreground text-sm">
              {query
                ? `No results for "${query}". Try a different search.`
                : "No books in this category yet."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
