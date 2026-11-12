"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, session, type AdminInfo } from "@/lib/api";

type AuthState = {
  admin: AdminInfo | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminInfo | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAdmin(session.token() ? session.admin() : null);
    setReady(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ token: string; admin: AdminInfo }>("/admin/login", {
      method: "POST",
      body: { email: email.trim().toLowerCase(), password },
    });
    if (!res?.token) throw new Error("Login failed. Please try again.");
    session.save(res.token, res.admin);
    setAdmin(res.admin);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/admin/logout", { method: "POST" });
    } catch {
      /* the token is dropped locally either way */
    }
    session.clear();
    setAdmin(null);
  }, []);

  return <AuthContext.Provider value={{ admin, ready, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
