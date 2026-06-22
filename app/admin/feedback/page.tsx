"use client";

import { useEffect, useState } from "react";
import { getAllFeedback } from "@/lib/firestore";
import type { Feedback } from "@/lib/types";
import { MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import { useAppStore } from "@/lib/store";

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, role, isLoadingAuth } = useAppStore();

  useEffect(() => {
    if (isLoadingAuth || !user || role !== "admin") return;
    getAllFeedback()
      .then(setFeedback)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isLoadingAuth, user, role]);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-amber-500/10 rounded-xl">
          <MessageSquare className="w-6 h-6 text-amber-500" />
        </div>
        <div>
          <h1 className="text-3xl font-heading font-bold">User Feedback</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {loading ? "Loading..." : `${feedback.length} message${feedback.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : feedback.length === 0 ? (
        <div className="text-center py-24 border rounded-2xl bg-muted/20">
          <p className="text-4xl mb-3">💬</p>
          <p className="font-medium">No feedback yet</p>
          <p className="text-muted-foreground text-sm mt-1">
            Users can submit feedback from their profile page.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {feedback.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border bg-card p-5 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {(f.userEmail ?? f.userId)?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{f.userEmail || f.userId}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(f.timestamp).toLocaleDateString("en-US", {
                        month: "long", day: "numeric", year: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </div>
              <div className="pl-12">
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {f.message}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
