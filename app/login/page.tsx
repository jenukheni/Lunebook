"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, User as UserIcon, ShieldCheck } from "lucide-react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/firebase/config";
import { getUserProfile } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type LoginRole = "user" | "admin";

export default function LoginPage() {
  const [role, setRole] = useState<LoginRole>("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const profile = await getUserProfile(cred.user.uid);

      if (!profile) {
        setError("User profile not found. Please sign up first.");
        setIsLoading(false);
        return;
      }

      if (role === "admin" && profile.role !== "admin") {
        setError("This account does not have admin privileges.");
        setIsLoading(false);
        return;
      }

      if (profile.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/discover");
      }
    } catch (err: unknown) {
      console.error(err);
      let msg = "An unexpected error occurred";
      if (err instanceof Error) {
        const code = (err as any).code;
        switch (code) {
          case "auth/user-not-found":
            msg = "No account found with this email.";
            break;
          case "auth/wrong-password":
            msg = "Incorrect password. Please try again.";
            break;
          case "auth/invalid-credential":
            msg = "Invalid email or password.";
            break;
          case "auth/too-many-requests":
            msg = "Too many failed attempts. Please try again later.";
            break;
          default:
            msg = err.message.replace("Firebase: ", "").replace(/\(auth\/.*\)\.?/, "").trim() || "Failed to log in";
        }
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background px-4">
      <Link
        href="/"
        className="absolute left-4 top-4 md:left-8 md:top-8 flex items-center gap-2 font-bold font-heading text-lg hover:text-primary transition-colors"
      >
        <BookOpen className="h-6 w-6 text-primary" />
        Lunebook
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="rounded-3xl border bg-card shadow-xl p-8 space-y-8">
          {/* Header */}
          <div className="text-center space-y-1">
            <h1 className="text-3xl font-heading font-bold tracking-tight">Welcome back</h1>
            <p className="text-muted-foreground text-sm">Sign in to your Lunebook account</p>
          </div>

          {/* Role Selector */}
          <div className="grid grid-cols-2 gap-3 p-1 bg-muted rounded-2xl">
            <button
              type="button"
              onClick={() => setRole("user")}
              className={cn(
                "flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200",
                role === "user"
                  ? "bg-background shadow text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <UserIcon className="w-4 h-4" />
              Login as User
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={cn(
                "flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200",
                role === "admin"
                  ? "bg-background shadow text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <ShieldCheck className="w-4 h-4" />
              Login as Admin
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                placeholder="you@example.com"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
                className="rounded-xl h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
                className="rounded-xl h-11"
              />
            </div>

            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-xl px-4 py-3"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-xl text-base font-semibold"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                `Sign In as ${role === "admin" ? "Admin" : "User"}`
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-primary font-medium hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
