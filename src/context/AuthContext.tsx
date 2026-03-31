"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { User } from "@/types";
import { getMe, clearToken, getToken } from "@/services/api";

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
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On mount: try to restore session from token
  useEffect(() => {
    const token = getToken();
    if (token) {
      // Try localStorage cache first for instant render
      const cached = localStorage.getItem("kk_user");
      if (cached) {
        try {
          setUserState(JSON.parse(cached));
        } catch {
          // ignore parse errors
        }
      }
      // Validate token with backend
      getMe()
        .then((freshUser) => {
          if (freshUser) {
            setUserState(freshUser);
            localStorage.setItem("kk_user", JSON.stringify(freshUser));
          } else {
            // Token invalid
            setUserState(null);
            clearToken();
            localStorage.removeItem("kk_user");
          }
        })
        .catch(() => {
          // If backend unreachable, keep cached user
        })
        .finally(() => setIsLoading(false));
    } else {
      localStorage.removeItem("kk_user");
      setIsLoading(false);
    }
  }, []);

  const setUser = useCallback((u: User | null) => {
    setUserState(u);
    if (u) localStorage.setItem("kk_user", JSON.stringify(u));
    else {
      localStorage.removeItem("kk_user");
      clearToken();
    }
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    localStorage.removeItem("kk_user");
    clearToken();
    if (typeof window !== "undefined") sessionStorage.clear();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
