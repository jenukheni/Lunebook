"use client";

import Link from "next/link";
import { BookOpen, Heart, User as UserIcon } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";
import { useAppStore } from "@/lib/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { auth } from "@/firebase/config";
import { signOut } from "firebase/auth";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { user, role } = useAppStore();
  const router = useRouter();
  const pathname = usePathname();

  // Hide navbar on admin routes (admin has its own sidebar)
  if (pathname?.startsWith("/admin")) return null;

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  const navLinks = [
    { href: "/discover", label: "Discover" },
    ...(user ? [{ href: "/library", label: "Favorites" }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center px-4 md:px-6 gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="font-heading text-xl font-bold tracking-tight text-primary">Lunebook</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex ml-6 gap-6 text-sm font-medium flex-1">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "transition-colors hover:text-primary",
                pathname === href ? "text-primary font-semibold" : "text-muted-foreground"
              )}
            >
              {label}
            </Link>
          ))}
          {role === "admin" && (
            <Link
              href="/admin"
              className="transition-colors hover:text-primary text-amber-500 font-semibold flex items-center gap-1"
            >
              👑 Admin
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="relative z-50">
            <ThemeToggle />
          </div>

          {/* Desktop user menu */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link href="/library">
                  <Button variant="ghost" size="icon" className="rounded-full" aria-label="Favorites">
                    <Heart className="h-4 w-4" />
                  </Button>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="ghost" size="icon" className="rounded-full w-9 h-9 bg-gradient-to-br from-primary to-secondary text-primary-foreground font-bold text-sm" />
                    }
                  >
                    {user.displayName?.[0]?.toUpperCase() ?? <UserIcon className="h-4 w-4" />}
                    <span className="sr-only">User menu</span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-3 py-2 border-b">
                      <p className="text-sm font-semibold truncate">{user.displayName ?? "User"}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <DropdownMenuItem onClick={() => router.push("/profile")}>My Profile</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push("/library")}>Favorites</DropdownMenuItem>
                    {role === "admin" && (
                      <DropdownMenuItem onClick={() => router.push("/admin")}>
                        👑 Admin Dashboard
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log In</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm" className="rounded-xl">Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu */}
          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" />
                </svg>
                <span className="sr-only">Menu</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onClick={() => router.push("/discover")}>Discover</DropdownMenuItem>
                {user && <DropdownMenuItem onClick={() => router.push("/library")}>Favorites</DropdownMenuItem>}
                {role === "admin" && (
                  <DropdownMenuItem onClick={() => router.push("/admin")}>👑 Admin Dashboard</DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                {user ? (
                  <>
                    <DropdownMenuItem onClick={() => router.push("/profile")}>My Profile</DropdownMenuItem>
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">Sign Out</DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem onClick={() => router.push("/login")}>Log In</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push("/signup")}>Sign Up</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
