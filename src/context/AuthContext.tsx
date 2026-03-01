"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { User } from "@/types";

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  logout: () => {},
  isLoading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("kk_user");
    if (stored) {
      try { return JSON.parse(stored); } catch { localStorage.removeItem("kk_user"); }
    }
    return null;
  });
  const isLoading = false;

  const setUser = useCallback((u: User | null) => {
    setUserState(u);
    if (u) localStorage.setItem("kk_user", JSON.stringify(u));
    else localStorage.removeItem("kk_user");
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    localStorage.removeItem("kk_user");
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
