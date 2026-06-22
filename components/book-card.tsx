"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Heart, BookOpen, Download } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import type { Book } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { toggleFavorite } from "@/lib/firestore";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/toast-provider";
import { Button } from "./ui/button";

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { user, favorites, toggleFavoriteLocal } = useAppStore();
  const isFavorited = favorites.includes(book.id);
  const [busy, setBusy] = useState(false);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || busy) return;
    setBusy(true);
    try {
      await toggleFavorite(user.uid, book.id, isFavorited);
      toggleFavoriteLocal(book.id);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const router = useRouter();

  return (
    <motion.div whileHover={{ y: -5, scale: 1.02 }} transition={{ duration: 0.2 }} className="h-full">
      <Card 
        onClick={() => router.push(`/book/${book.id}`)}
        className="h-full flex flex-col overflow-hidden border-0 shadow-sm hover:shadow-lg transition-shadow bg-card group relative cursor-pointer"
      >
        <CardContent className="p-0 flex flex-col h-full">
            <div className="aspect-[2/3] relative bg-muted w-full overflow-hidden">
              {book.coverImage ? (
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="object-cover w-full h-full rounded-t-xl group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full text-muted-foreground bg-gradient-to-br from-primary/10 to-secondary/10 text-xs text-center px-2">
                  {book.title}
                </div>
              )}
              {/* Favorite overlay button */}
              {user && (
                <button
                  onClick={handleFavorite}
                  disabled={busy}
                  className={cn(
                    "absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-all duration-200",
                    isFavorited
                      ? "bg-red-500 text-white opacity-100"
                      : "bg-black/40 text-white opacity-0 group-hover:opacity-100"
                  )}
                  aria-label={isFavorited ? "Remove from favorites" : "Add to favorites"}
                >
                  <Heart className={cn("w-3.5 h-3.5", isFavorited && "fill-current")} />
                </button>
              )}
              {/* Category badge */}
              <div className="absolute bottom-2 left-2">
                <span className="text-[10px] bg-black/60 text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
                  {book.category}
                </span>
              </div>
            </div>
          <div className="p-3 flex flex-col flex-1">
            <div className="space-y-0.5 mb-3">
              <h4 className="font-heading font-semibold text-sm line-clamp-1">{book.title}</h4>
              <p className="text-xs text-muted-foreground line-clamp-1">{book.author}</p>
            </div>
            <div className="mt-auto flex items-center gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
              <Button 
                size="sm" 
                className="flex-1 h-8 text-xs rounded-lg gap-1.5"
                onClick={(e) => { e.stopPropagation(); router.push(`/reader/${book.id}`); }}
              >
                <BookOpen className="w-3.5 h-3.5" /> Read
              </Button>
              <Button
                size="sm"
                variant="secondary"
                className="w-10 h-8 p-0 rounded-lg shrink-0"
                onClick={handleDownload}
                title="Download PDF"
              >
                <Download className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function BookCardSkeleton() {
  return (
    <Card className="overflow-hidden border-0 shadow-sm">
      <CardContent className="p-0">
        <Skeleton className="aspect-[2/3] w-full rounded-t-xl" />
        <div className="p-3 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </CardContent>
    </Card>
  );
}
