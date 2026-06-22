"use client";

import { useEffect, useState } from "react";
import { BookMarked, Users, MessageSquare, TrendingUp, Globe } from "lucide-react";
import { getAllBooks, getAllUsers, getAllFeedback } from "@/lib/firestore";
import { BookCard } from "@/components/book-card";
import type { Book, UserProfile, Feedback } from "@/lib/types";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ label, value, icon, color }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border bg-card p-6 flex items-center gap-4 shadow-sm"
    >
      <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-3xl font-heading font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  const { user, role, isLoadingAuth } = useAppStore();

  useEffect(() => {
    if (isLoadingAuth || !user || role !== "admin") return;
    
    Promise.all([getAllBooks(), getAllUsers(), getAllFeedback()])
      .then(([b, u, f]) => { setBooks(b); setUsers(u); setFeedback(f); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isLoadingAuth, user, role]);

  const publishedCount = books.filter((b) => b.published).length;
  const draftCount = books.filter((b) => !b.published).length;
  const recentBooks = books.filter((b) => b.published).slice(0, 6);

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Overview of your Lunebook platform</p>
        </div>
        <Link href="/admin/add-book">
          <Button className="rounded-xl gap-2">
            + Add New Book
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Books"
          value={loading ? "—" : books.length}
          icon={<BookMarked className="w-6 h-6 text-primary" />}
          color="bg-primary/10"
        />
        <StatCard
          label="Published Books"
          value={loading ? "—" : publishedCount}
          icon={<Globe className="w-6 h-6 text-emerald-500" />}
          color="bg-emerald-500/10"
        />
        <StatCard
          label="Registered Users"
          value={loading ? "—" : users.length}
          icon={<Users className="w-6 h-6 text-violet-500" />}
          color="bg-violet-500/10"
        />
        <StatCard
          label="Feedback Messages"
          value={loading ? "—" : feedback.length}
          icon={<MessageSquare className="w-6 h-6 text-amber-500" />}
          color="bg-amber-500/10"
        />
      </div>

      {/* Recent Books */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Recently Added Books
          </h2>
          <Link href="/admin/books" className="text-sm text-primary hover:underline">View all →</Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-muted rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recentBooks.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground border rounded-2xl bg-muted/20">
            <p className="text-lg font-medium">No books yet</p>
            <p className="text-sm mt-1">Start by adding your first book.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {recentBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>

      {/* Recent Feedback */}
      {feedback.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-heading font-semibold">Recent Feedback</h2>
            <Link href="/admin/feedback" className="text-sm text-primary hover:underline">View all →</Link>
          </div>
          <div className="space-y-3">
            {feedback.slice(0, 3).map((f) => (
              <div key={f.id} className="rounded-2xl border bg-card p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{f.userEmail || f.userId}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(f.timestamp).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">{f.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
