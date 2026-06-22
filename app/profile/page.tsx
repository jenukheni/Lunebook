"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User as UserIcon, Mail, Shield, Heart, MessageSquare, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/firebase/config";
import { getUserProfile, submitFeedback } from "@/lib/firestore";
import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { UserProfile } from "@/lib/types";
import { motion } from "framer-motion";
import { toast } from "@/components/toast-provider";

export default function ProfilePage() {
  const { user, role, favorites, isLoadingAuth } = useAppStore();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [feedback, setFeedback] = useState("");
  const [sendingFeedback, setSendingFeedback] = useState(false);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (!user) { router.push("/login"); return; }
    getUserProfile(user.uid).then(setProfile).catch(console.error);
  }, [user, isLoadingAuth, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !feedback.trim()) return;
    setSendingFeedback(true);
    try {
      await submitFeedback(user.uid, user.email ?? "", feedback.trim());
      setFeedback("");
      toast.success("Feedback submitted! Thank you.");
    } catch {
      toast.error("Failed to submit feedback.");
    } finally {
      setSendingFeedback(false);
    }
  };

  if (isLoadingAuth || !profile) {
    return (
      <div className="container mx-auto px-4 py-16 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-10 max-w-2xl space-y-8">
      <h1 className="text-3xl font-heading font-bold">My Profile</h1>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border bg-card shadow-sm p-6 space-y-5"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold font-heading shadow-lg">
            {profile.name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div>
            <h2 className="text-xl font-heading font-semibold">{profile.name}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                  role === "admin"
                    ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                    : "bg-primary/10 text-primary border border-primary/20"
                }`}
              >
                {role === "admin" ? "👑 Admin" : "📚 User"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Mail className="w-4 h-4 shrink-0" />
            <span>{profile.email}</span>
          </div>
          <div className="flex items-center gap-3 text-muted-foreground">
            <Heart className="w-4 h-4 text-red-500 fill-red-500 shrink-0" />
            <span>{favorites.length} favorite book{favorites.length !== 1 ? "s" : ""}</span>
          </div>
          {profile.createdAt && (
            <div className="flex items-center gap-3 text-muted-foreground">
              <UserIcon className="w-4 h-4 shrink-0" />
              <span>
                Member since{" "}
                {new Date(profile.createdAt).toLocaleDateString("en-US", {
                  month: "long", year: "numeric",
                })}
              </span>
            </div>
          )}
        </div>

        <Button
          variant="outline"
          className="w-full rounded-xl gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </Button>
      </motion.div>

      {/* Feedback Form */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border bg-card shadow-sm p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          <h3 className="font-heading font-semibold text-lg">Send Feedback</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Have suggestions or found a bug? Let us know!
        </p>
        <form onSubmit={handleFeedback} className="space-y-3">
          <Textarea
            placeholder="Share your thoughts, suggestions, or report an issue..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={4}
            required
            className="rounded-xl resize-none"
          />
          <Button
            type="submit"
            disabled={sendingFeedback || !feedback.trim()}
            className="rounded-xl"
          >
            {sendingFeedback ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Sending...
              </span>
            ) : (
              "Submit Feedback"
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
