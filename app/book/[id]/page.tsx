"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, BookOpen, Download, Heart, Tag, User, Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getBook } from "@/lib/firestore";
import { toggleFavorite } from "@/lib/firestore";
import { useAppStore } from "@/lib/store";
import type { Book } from "@/lib/types";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { toast } from "@/components/toast-provider";

export default function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, favorites, toggleFavoriteLocal } = useAppStore();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [favBusy, setFavBusy] = useState(false);

  const isFavorited = book ? favorites.includes(book.id) : false;

  useEffect(() => {
    if (!id) return;
    getBook(id)
      .then(setBook)
      .catch(() => toast.error("Failed to load book"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleFavorite = async () => {
    if (!user || !book) return;
    setFavBusy(true);
    try {
      await toggleFavorite(user.uid, book.id, isFavorited);
      toggleFavoriteLocal(book.id);
      toast.success(isFavorited ? "Removed from favorites" : "Added to favorites");
    } catch {
      toast.error("Failed to update favorites");
    } finally {
      setFavBusy(false);
    }
  };

  const handleDownload = async () => {
    if (!book?.fileURL) return;
    try {
      const response = await fetch(book.fileURL);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${book.title}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Download started!");
    } catch {
      toast.error("Failed to download. Opening in new tab...");
      window.open(book.fileURL, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-5 w-32 mb-8" />
        <div className="flex flex-col md:flex-row gap-10">
          <Skeleton className="w-full md:w-64 aspect-[2/3] rounded-2xl flex-shrink-0" />
          <div className="flex-1 space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-5 w-1/4" />
            <div className="flex gap-3 pt-4">
              <Skeleton className="h-11 w-32 rounded-xl" />
              <Skeleton className="h-11 w-11 rounded-full" />
              <Skeleton className="h-11 w-11 rounded-full" />
            </div>
            <Skeleton className="h-32 w-full mt-6 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="text-center py-32 space-y-4">
        <p className="text-5xl">📖</p>
        <h2 className="text-2xl font-heading font-bold">Book not found</h2>
        <p className="text-muted-foreground">This book may have been removed or doesn&apos;t exist.</p>
        <Button onClick={() => router.push("/discover")}>Back to Discover</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      <Link
        href="/discover"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-10 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Discover
      </Link>

      <div className="flex flex-col md:flex-row gap-10 lg:gap-16">
        {/* Cover */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full md:w-56 lg:w-72 flex-shrink-0"
        >
          <div className="aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl border bg-muted">
            {book.coverImage ? (
              <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20 text-muted-foreground p-4 text-center text-sm font-medium">
                {book.title}
              </div>
            )}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 space-y-6"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
                {book.category}
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-heading font-bold tracking-tight leading-tight">
              {book.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
              <span className="flex items-center gap-1.5 text-sm">
                <User className="w-3.5 h-3.5" /> {book.author}
              </span>
              {book.createdAt && (
                <span className="flex items-center gap-1.5 text-sm">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(book.createdAt).toLocaleDateString("en-US", {
                    year: "numeric", month: "long", day: "numeric",
                  })}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={`/reader/${book.id}`}>
              <Button size="lg" className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                <BookOpen className="w-5 h-5" /> Read Now
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="gap-2 rounded-xl"
              onClick={handleDownload}
            >
              <Download className="w-5 h-5" /> Download PDF
            </Button>
            {user && (
              <Button
                size="icon"
                variant="outline"
                className={cn(
                  "h-11 w-11 rounded-full transition-colors",
                  isFavorited && "bg-red-500 text-white border-red-500 hover:bg-red-600 hover:border-red-600"
                )}
                onClick={handleFavorite}
                disabled={favBusy}
                aria-label="Toggle favorite"
              >
                <Heart className={cn("w-5 h-5", isFavorited && "fill-current")} />
              </Button>
            )}
          </div>

          {/* Description */}
          <div className="pt-6 border-t space-y-3">
            <h3 className="font-heading text-lg font-semibold">About this book</h3>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {book.description || "No description available for this book."}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
