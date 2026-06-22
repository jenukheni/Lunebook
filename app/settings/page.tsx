"use client";

import { useAppStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth } from "@/firebase/config";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

export default function SettingsPage() {
  const { user } = useAppStore();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  if (!user) {
    return <div className="p-24 text-center">Please log in to view settings.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl min-h-[calc(100vh-16rem)]">
      <h1 className="text-3xl font-bold font-heading mb-8">Settings</h1>

      <div className="space-y-8">
        <section className="space-y-4 p-6 border rounded-2xl bg-card">
          <h2 className="text-xl font-semibold font-heading border-b pb-2">Profile</h2>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Display Name</Label>
              <Input id="name" defaultValue={user.displayName || ""} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" defaultValue={user.email || ""} disabled />
              <p className="text-xs text-muted-foreground">Email cannot be changed directly.</p>
            </div>
            <Button className="w-fit">Save Changes</Button>
          </div>
        </section>

        <section className="space-y-4 p-6 border rounded-2xl bg-card flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold font-heading">Appearance</h2>
            <p className="text-sm text-muted-foreground">Toggle between light and dark themes.</p>
          </div>
          <ThemeToggle />
        </section>

        <section className="space-y-4 p-6 border rounded-2xl border-destructive/20 bg-destructive/5">
          <h2 className="text-xl font-semibold font-heading text-destructive">Danger Zone</h2>
          <p className="text-sm text-muted-foreground">Log out or delete your account permanently.</p>
          <div className="flex gap-4">
            <Button variant="outline" onClick={handleLogout}>Log Out</Button>
            <Button variant="destructive">Delete Account</Button>
          </div>
        </section>
      </div>
    </div>
  );
}
