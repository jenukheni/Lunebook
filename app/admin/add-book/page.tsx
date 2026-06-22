"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, ImageIcon, FileText, ArrowLeft, Globe, EyeOff, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addBook } from "@/lib/firestore";
import { uploadBookPDF, uploadCoverImage } from "@/lib/storage";
import { BOOK_CATEGORIES, type BookCategory } from "@/lib/types";
import { toast } from "@/components/toast-provider";
import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function AddBookPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<BookCategory>(BOOK_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [externalPdfUrl, setExternalPdfUrl] = useState("");
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [externalCoverUrl, setExternalCoverUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [coverProgress, setCoverProgress] = useState(0);
  const [publishNow, setPublishNow] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleGoogleBooksSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/book-search?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Failed with status ${res.status}`);
      }
      const data = await res.json();
      
      if (data.title) setTitle(data.title);
      if (data.author) setAuthor(data.author);
      if (data.description) setDescription(data.description);
      
      if (data.categories?.length > 0) {
        const apiCat = data.categories[0];
        const matched = BOOK_CATEGORIES.find(c => apiCat.toLowerCase().includes(c.toLowerCase()));
        if (matched) setCategory(matched as BookCategory);
      }

      if (data.coverImage) {
        setExternalCoverUrl(data.coverImage);
        setCoverPreview(data.coverImage);
        setCoverFile(null);
      }

      if (data.pdfUrl) {
        setExternalPdfUrl(data.pdfUrl);
        setPdfFile(null);
        toast.success("Auto-filled details and found free PDF!");
      } else {
        setExternalPdfUrl("");
        toast.success("Auto-filled details, but no online PDF was found.");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Error fetching from book search service.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setExternalCoverUrl("");
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile && !externalPdfUrl && publishNow) { 
      toast.error("Please upload a PDF file or provide an external PDF link before publishing."); 
      return; 
    }

    setUploading(true);
    try {
      const tempId = `book_${Date.now()}`;

      const withTimeout = <T,>(promise: Promise<T>, ms: number, msg: string) => 
        Promise.race([
          promise, 
          new Promise<T>((_, reject) => setTimeout(() => reject(new Error(msg)), ms))
        ]);

      const uploadTask = async () => {
        let finalFileURL = externalPdfUrl; // Default to external PDF if exists
        let finalCoverImage = externalCoverUrl; // Default to the external URL if it exists

        if (pdfFile && pdfFile.size > 0) {
          finalFileURL = await uploadBookPDF(pdfFile, tempId, setPdfProgress);
        }

        if (coverFile && coverFile.size > 0 && !externalCoverUrl) {
          try {
            // 5 second timeout for cover image
            finalCoverImage = await withTimeout(
              uploadCoverImage(coverFile, tempId, setCoverProgress),
              5000,
              "Cover image upload timed out"
            );
          } catch (coverErr: any) {
            // Suppress console.error to avoid Next.js overlay
            toast.error(coverErr.message || "Cover image upload failed. Saving draft without it.");
          }
        }

        const bookData = { title, author, category, description, fileURL: finalFileURL, coverImage: finalCoverImage, published: publishNow };
        
        try {
          // 8 second timeout for Firestore save
          await withTimeout(addBook(bookData), 8000, "Database save timed out");
        } catch (dbErr: any) {
          throw new Error("Failed to save book to database: " + dbErr.message);
        }
      };

      await uploadTask();

      toast.success(publishNow ? "Book published successfully!" : "Book saved as draft.");
      router.push("/admin/books");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload book. Please try again.");
    } finally {
      setUploading(false);
      setPdfProgress(0);
      setCoverProgress(0);
    }
  };

  return (
    <div className="p-8 max-w-2xl space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/admin/books" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-heading font-bold">Add New Book</h1>
          <p className="text-muted-foreground text-sm">Upload a PDF and fill in the book details</p>
        </div>
      </div>

      {/* Google Books Auto-fill */}
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Search className="w-4 h-4 text-primary" /> Auto-fill with Google Books
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Search by ISBN or Title to automatically fill in the book details and cover image.
          </p>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="e.g. 9780743273565 or The Great Gatsby"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleGoogleBooksSearch(); } }}
            className="flex-1 bg-background"
          />
          <Button 
            type="button" 
            variant="secondary" 
            onClick={handleGoogleBooksSearch}
            disabled={isSearching || !searchQuery.trim()}
          >
            {isSearching ? "Searching..." : "Search"}
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cover Image Upload */}
        <div className="space-y-2">
          <Label>Cover Image</Label>
          <label
            htmlFor="cover-upload"
            className={cn(
              "flex flex-col items-center justify-center w-full border-2 border-dashed rounded-2xl cursor-pointer transition-colors",
              coverPreview ? "border-primary/40 bg-primary/5" : "border-muted-foreground/30 hover:border-primary/40 hover:bg-muted/50"
            )}
            style={{ minHeight: coverPreview ? "auto" : "160px" }}
          >
            {coverPreview ? (
              <div className="relative w-full flex justify-center py-4">
                <img src={coverPreview} alt="Cover preview" className="h-48 object-cover rounded-xl shadow" />
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); setCoverPreview(null); setCoverFile(null); setExternalCoverUrl(""); }}
                  className="absolute top-2 right-4 bg-destructive/80 text-white rounded-full p-1 text-xs"
                >✕</button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
                <ImageIcon className="w-8 h-8" />
                <p className="text-sm font-medium">Click to upload cover image</p>
                <p className="text-xs">PNG, JPG up to 5MB</p>
              </div>
            )}
            <input
              id="cover-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleCoverChange}
            />
          </label>
          {coverProgress > 0 && coverProgress < 100 && (
            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
              <div className="bg-primary h-full transition-all duration-300" style={{ width: `${coverProgress}%` }} />
            </div>
          )}
        </div>

        {/* PDF Upload or Link */}
        <div className="space-y-2">
          <Label>PDF File {publishNow && <span className="text-destructive">*</span>}</Label>
          <div className="grid gap-3">
            <label
              htmlFor="pdf-upload"
              className={cn(
                "flex items-center gap-4 w-full px-4 py-4 border-2 border-dashed rounded-2xl cursor-pointer transition-colors",
                pdfFile ? "border-primary/40 bg-primary/5" : "border-muted-foreground/30 hover:border-primary/40 hover:bg-muted/50"
              )}
            >
              <FileText className={cn("w-6 h-6 shrink-0", pdfFile ? "text-primary" : "text-muted-foreground")} />
              <div className="min-w-0">
                {pdfFile ? (
                  <>
                    <p className="text-sm font-medium truncate">{pdfFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium">Click to upload PDF</p>
                    <p className="text-xs text-muted-foreground">PDF files only</p>
                  </>
                )}
              </div>
              <input
                id="pdf-upload"
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  setPdfFile(file);
                  if (file) setExternalPdfUrl(""); // Clear external URL if file is chosen
                }}
              />
            </label>

            <div className="flex items-center gap-2">
              <div className="h-px bg-border flex-1" />
              <span className="text-xs text-muted-foreground font-medium">OR</span>
              <div className="h-px bg-border flex-1" />
            </div>

            <div className="space-y-1">
              <Input
                placeholder="Paste external PDF link (e.g., https://example.com/book.pdf)"
                value={externalPdfUrl}
                onChange={(e) => {
                  setExternalPdfUrl(e.target.value);
                  if (e.target.value) setPdfFile(null); // Clear file upload if URL is entered
                }}
                className="rounded-xl h-11 text-sm bg-background"
              />
              <p className="text-[11px] text-muted-foreground px-1">
                Provides a direct URL to read the book from. Auto-fill will populate this if a public domain PDF is found.
              </p>
            </div>
          </div>
          {pdfProgress > 0 && pdfProgress < 100 && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Uploading PDF... {Math.round(pdfProgress)}%</p>
              <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                <div className="bg-primary h-full transition-all duration-300" style={{ width: `${pdfProgress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
          <Input
            id="title"
            placeholder="e.g. The Great Gatsby"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="rounded-xl h-11"
          />
        </div>

        {/* Author */}
        <div className="space-y-2">
          <Label htmlFor="author">Author <span className="text-destructive">*</span></Label>
          <Input
            id="author"
            placeholder="e.g. F. Scott Fitzgerald"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            className="rounded-xl h-11"
          />
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as BookCategory)}
            className="w-full rounded-xl h-11 border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {BOOK_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Brief summary of the book..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="rounded-xl resize-none"
          />
        </div>

        {/* Publish Toggle */}
        <div className="rounded-2xl border bg-muted/30 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {publishNow ? (
              <Globe className="w-5 h-5 text-emerald-500 shrink-0" />
            ) : (
              <EyeOff className="w-5 h-5 text-muted-foreground shrink-0" />
            )}
            <div>
              <p className="text-sm font-medium">
                {publishNow ? "Publish immediately" : "Save as draft"}
              </p>
              <p className="text-xs text-muted-foreground">
                {publishNow
                  ? "This book will be visible to all users right away."
                  : "Only admins can see draft books. You can publish later."}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={publishNow}
            onClick={() => setPublishNow((p) => !p)}
            className={cn(
              "relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 shrink-0",
              publishNow ? "bg-emerald-500" : "bg-muted-foreground/30"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200",
                publishNow ? "translate-x-5" : "translate-x-0"
              )}
            />
          </button>
        </div>

        <Button
          type="submit"
          disabled={uploading}
          className="w-full h-12 rounded-xl text-base font-semibold gap-2"
        >
          {uploading ? (
            <>
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              {publishNow ? "Upload & Publish" : "Save as Draft"}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
