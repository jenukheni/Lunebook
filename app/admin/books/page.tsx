"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2, Eye, PlusCircle, Globe, EyeOff } from "lucide-react";
import { getAllBooks, deleteBook, publishBook, unpublishBook } from "@/lib/firestore";
import { deleteBookFiles } from "@/lib/storage";
import type { Book } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/toast-provider";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";

export default function ManageBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const { user, role, isLoadingAuth } = useAppStore();

  const load = () => {
    setLoading(true);
    getAllBooks().then(setBooks).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { 
    if (isLoadingAuth || !user || role !== "admin") return;
    load(); 
  }, [isLoadingAuth, user, role]);

  const handleDelete = async (book: Book) => {
    if (!confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    setDeletingId(book.id);
    try {
      await Promise.all([deleteBook(book.id), deleteBookFiles(book.id)]);
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
      toast.success(`"${book.title}" deleted.`);
    } catch {
      toast.error("Failed to delete book.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleTogglePublish = async (book: Book) => {
    setTogglingId(book.id);
    try {
      if (book.published) {
        await unpublishBook(book.id);
        setBooks((prev) => prev.map((b) => b.id === book.id ? { ...b, published: false } : b));
        toast.success(`"${book.title}" moved to drafts.`);
      } else {
        await publishBook(book.id);
        setBooks((prev) => prev.map((b) => b.id === book.id ? { ...b, published: true } : b));
        toast.success(`"${book.title}" is now published!`);
      }
    } catch {
      toast.error("Failed to update publish status.");
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = books.filter((b) => {
    if (filter === "published") return b.published;
    if (filter === "draft") return !b.published;
    return true;
  });

  const publishedCount = books.filter((b) => b.published).length;
  const draftCount = books.filter((b) => !b.published).length;

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Manage Books</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {books.length} total · {publishedCount} published · {draftCount} draft
          </p>
        </div>
        <Link href="/admin/add-book">
          <Button className="gap-2 rounded-xl"><PlusCircle className="w-4 h-4" /> Add Book</Button>
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 p-1 bg-muted rounded-xl w-fit">
        {(["all", "published", "draft"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 capitalize",
              filter === f
                ? "bg-background shadow text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {f === "all" ? `All (${books.length})` : f === "published" ? `Published (${publishedCount})` : `Drafts (${draftCount})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 border rounded-2xl bg-muted/20 space-y-3">
          <p className="text-3xl">📚</p>
          <p className="font-medium">
            {filter === "all" ? "No books yet" : filter === "draft" ? "No drafts" : "No published books"}
          </p>
          {filter === "all" && (
            <Link href="/admin/add-book">
              <Button className="rounded-xl mt-2">Add your first book</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Cover</th>
                <th className="text-left px-4 py-3 font-semibold">Title</th>
                <th className="text-left px-4 py-3 font-semibold hidden md:table-cell">Author</th>
                <th className="text-left px-4 py-3 font-semibold hidden lg:table-cell">Category</th>
                <th className="text-left px-4 py-3 font-semibold">Status</th>
                <th className="text-right px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <AnimatePresence initial={false}>
                {filtered.map((book) => (
                  <motion.tr
                    key={book.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="w-10 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
                        {book.coverImage ? (
                          <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20" />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium max-w-[200px]">
                      <p className="truncate">{book.title}</p>
                      <p className="text-xs text-muted-foreground truncate md:hidden">{book.author}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{book.author}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary font-medium">
                        {book.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleTogglePublish(book)}
                        disabled={togglingId === book.id}
                        title={book.published ? "Click to unpublish" : "Click to publish"}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all",
                          book.published
                            ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-muted text-muted-foreground border border-border hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-500/20",
                          togglingId === book.id && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        {togglingId === book.id ? (
                          <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                        ) : book.published ? (
                          <Globe className="w-3 h-3" />
                        ) : (
                          <EyeOff className="w-3 h-3" />
                        )}
                        {book.published ? "Published" : "Draft"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/book/${book.id}`} target="_blank">
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" title="Preview">
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Link href={`/admin/books/${book.id}/edit`}>
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" title="Edit">
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 rounded-lg text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(book)}
                          disabled={deletingId === book.id}
                          title="Delete"
                        >
                          {deletingId === book.id ? (
                            <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
