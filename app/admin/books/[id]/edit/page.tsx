"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ImageIcon, FileText, Globe, EyeOff, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getBook, updateBook } from "@/lib/firestore";
import { uploadCoverImage, uploadBookPDF } from "@/lib/storage";
import { BOOK_CATEGORIES, type BookCategory, type Book } from "@/lib/types";
import { toast } from "@/components/toast-provider";
import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function EditBookPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<BookCategory>(BOOK_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [published, setPublished] = useState(false);

  // Existing URLs (from DB)
  const [existingCover, setExistingCover] = useState("");
  const [existingPDF, setExistingPDF] = useState("");

  // New file uploads
  const [newCoverFile, setNewCoverFile] = useState<File | null>(null);
  const [newPdfFile, setNewPdfFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverProgress, setCoverProgress] = useState(0);
  const [pdfProgress, setPdfProgress] = useState(0);

  useEffect(() => {
    if (!id) return;
    getBook(id)
      .then((book) => {
        if (!book) { toast.error("Book not found."); router.push("/admin/books"); return; }
        setTitle(book.title);
        setAuthor(book.author);
        setCategory(book.category as BookCategory);
        setDescription(book.description ?? "");
        setPublished(book.published ?? false);
        setExistingCover(book.coverImage ?? "");
        setExistingPDF(book.fileURL ?? "");
      })
      .catch(() => toast.error("Failed to load book."))
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewCoverFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let coverImage = existingCover;
      let fileURL = existingPDF;

      if (newCoverFile) {
        coverImage = await uploadCoverImage(newCoverFile, id, setCoverProgress);
      }
      if (newPdfFile) {
        fileURL = await uploadBookPDF(newPdfFile, id, setPdfProgress);
      }

      await updateBook(id, { title, author, category, description, published, coverImage, fileURL });
      toast.success("Book updated successfully!");
      router.push("/admin/books");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes.");
    } finally {
      setSaving(false);
      setCoverProgress(0);
      setPdfProgress(0);
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6 max-w-2xl">
        <div className="h-8 w-48 bg-muted rounded-lg animate-pulse" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-11 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/admin/books" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-heading font-bold">Edit Book</h1>
          <p className="text-muted-foreground text-sm">Update book details and files</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Cover Image */}
        <div className="space-y-2">
          <Label>Cover Image</Label>
          {/* Current cover preview */}
          {(coverPreview ?? existingCover) && (
            <div className="flex items-start gap-4 p-4 rounded-2xl border bg-muted/30">
              <img
                src={coverPreview ?? existingCover}
                alt="Cover"
                className="h-32 w-auto rounded-xl object-cover shadow-md"
              />
              <div className="flex-1 space-y-1 min-w-0">
                <p className="text-sm font-medium">
                  {coverPreview ? "New cover selected" : "Current cover"}
                </p>
                {coverPreview && (
                  <p className="text-xs text-muted-foreground truncate">{newCoverFile?.name}</p>
                )}
                <label
                  htmlFor="cover-upload"
                  className="inline-flex items-center gap-2 text-xs text-primary cursor-pointer hover:underline"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Replace cover image
                  <input id="cover-upload" type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
                </label>
              </div>
            </div>
          )}
          {!existingCover && !coverPreview && (
            <label
              htmlFor="cover-upload"
              className="flex flex-col items-center justify-center w-full border-2 border-dashed rounded-2xl cursor-pointer transition-colors border-muted-foreground/30 hover:border-primary/40 hover:bg-muted/50"
              style={{ minHeight: "140px" }}
            >
              <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
                <ImageIcon className="w-8 h-8" />
                <p className="text-sm font-medium">Click to upload cover image</p>
                <p className="text-xs">PNG, JPG up to 5MB</p>
              </div>
              <input id="cover-upload" type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
            </label>
          )}
          {coverProgress > 0 && coverProgress < 100 && (
            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
              <div className="bg-primary h-full transition-all" style={{ width: `${coverProgress}%` }} />
            </div>
          )}
        </div>

        {/* PDF File */}
        <div className="space-y-2">
          <Label>PDF File</Label>
          <div className="rounded-2xl border bg-muted/30 p-4 space-y-3">
            {existingPDF && (
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">Current PDF</p>
                  <a
                    href={existingPDF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline truncate block"
                  >
                    View current PDF ↗
                  </a>
                </div>
              </div>
            )}
            <label
              htmlFor="pdf-upload"
              className={cn(
                "flex items-center gap-4 w-full px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer transition-colors",
                newPdfFile ? "border-primary/40 bg-primary/5" : "border-muted-foreground/30 hover:border-primary/40"
              )}
            >
              <FileText className={cn("w-5 h-5 shrink-0", newPdfFile ? "text-primary" : "text-muted-foreground")} />
              <div className="min-w-0">
                {newPdfFile ? (
                  <>
                    <p className="text-sm font-medium truncate">{newPdfFile.name}</p>
                    <p className="text-xs text-muted-foreground">{(newPdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium">{existingPDF ? "Replace PDF (optional)" : "Upload PDF"}</p>
                    <p className="text-xs text-muted-foreground">PDF files only</p>
                  </>
                )}
              </div>
              <input
                id="pdf-upload"
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => setNewPdfFile(e.target.files?.[0] ?? null)}
              />
            </label>
            {pdfProgress > 0 && pdfProgress < 100 && (
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Uploading PDF... {Math.round(pdfProgress)}%</p>
                <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                  <div className="bg-primary h-full transition-all" style={{ width: `${pdfProgress}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
          <Input
            id="title"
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
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="rounded-xl resize-none"
          />
        </div>

        {/* Publish Toggle */}
        <div className="rounded-2xl border bg-muted/30 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {published ? (
              <Globe className="w-5 h-5 text-emerald-500 shrink-0" />
            ) : (
              <EyeOff className="w-5 h-5 text-muted-foreground shrink-0" />
            )}
            <div>
              <p className="text-sm font-medium">
                {published ? "Published — visible to all users" : "Draft — only visible to admins"}
              </p>
              <p className="text-xs text-muted-foreground">
                Toggle to change publish status immediately on save.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={published}
            onClick={() => setPublished((p) => !p)}
            className={cn(
              "relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 shrink-0",
              published ? "bg-emerald-500" : "bg-muted-foreground/30"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200",
                published ? "translate-x-5" : "translate-x-0"
              )}
            />
          </button>
        </div>

        <div className="flex gap-3 pt-2">
          <Link href="/admin/books" className="flex-1">
            <Button variant="outline" type="button" className="w-full rounded-xl">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-xl gap-2"
          >
            {saving ? (
              <>
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
