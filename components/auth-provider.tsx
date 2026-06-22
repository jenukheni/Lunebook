"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/firebase/config";
import { useAppStore } from "@/lib/store";
import { getUserProfile } from "@/lib/firestore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setIsLoadingAuth, setRole, setFavorites } = useAppStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
        });
        // Fetch Firestore profile for role + favorites
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          if (profile) {
            setRole(profile.role);
            setFavorites(profile.favorites ?? []);
          }
        } catch (err) {
          console.error("Failed to load user profile:", err);
        }
      } else {
        setUser(null);
        setRole(null);
        setFavorites([]);
      }
      setIsLoadingAuth(false);
    });

    return () => unsubscribe();
  }, [setUser, setIsLoadingAuth, setRole, setFavorites]);

  return <>{children}</>;
}
