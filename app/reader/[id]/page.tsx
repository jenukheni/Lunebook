"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Download, Heart, Maximize2, Minimize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBook } from "@/lib/firestore";
import { toggleFavorite } from "@/lib/firestore";
import { useAppStore } from "@/lib/store";
import type { Book } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "@/components/toast-provider";

export default function ReaderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, favorites, toggleFavoriteLocal } = useAppStore();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [favBusy, setFavBusy] = useState(false);

  const isFavorited = book ? favorites.includes(book.id) : false;

  useEffect(() => {
    if (!id) return;
    getBook(id)
      .then(setBook)
      .catch(() => toast.error("Failed to load book"))
      .finally(() => setLoading(false));
  }, [id]);

  // Auto-hide controls after 3s of no movement
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      setShowControls(true);
      clearTimeout(timer);
      timer = setTimeout(() => setShowControls(false), 3000);
    };
    window.addEventListener("mousemove", show);
    window.addEventListener("touchstart", show);
    show();
    return () => {
      window.removeEventListener("mousemove", show);
      window.removeEventListener("touchstart", show);
      clearTimeout(timer);
    };
  }, []);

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
      const a = document.createElement("a");
      a.href = book.fileURL;
      a.target = "_blank";
      a.download = `${book.title}.pdf`;
      a.click();
      toast.success("Download started!");
    } catch {
      toast.error("Download failed");
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center gap-4 bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground text-sm">Loading book...</p>
      </div>
    );
  }

  if (!book || !book.fileURL) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center gap-4">
        <p className="text-2xl font-heading font-bold">No PDF available</p>
        <p className="text-muted-foreground text-sm">This book doesn&apos;t have a PDF file attached.</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#1a1a2e] text-white overflow-hidden">
      {/* Top Controls Bar */}
      <div
        className={cn(
          "fixed top-0 left-0 right-0 z-50 h-14 bg-black/80 backdrop-blur-md border-b border-white/10",
          "flex items-center justify-between px-4 gap-4 transition-all duration-300",
          showControls ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-full"
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10 shrink-0"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <p className="font-heading font-semibold text-sm truncate">{book.title}</p>
            <p className="text-white/60 text-xs truncate">{book.author}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {user && (
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "text-white hover:bg-white/10",
                isFavorited && "text-red-400"
              )}
              onClick={handleFavorite}
              disabled={favBusy}
            >
              <Heart className={cn("w-4 h-4", isFavorited && "fill-current")} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
            onClick={handleDownload}
          >
            <Download className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* PDF Iframe */}
      <iframe
        src={`${book.fileURL}#toolbar=1&navpanes=1&scrollbar=1`}
        title={book.title}
        className="flex-1 w-full border-0"
        style={{ marginTop: showControls ? "3.5rem" : 0, transition: "margin-top 0.3s" }}
        allow="fullscreen"
      />
    </div>
  );
}
