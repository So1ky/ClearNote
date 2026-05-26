"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { authApi } from "@/frontend/api/authApi";
import { ApiError } from "@/frontend/api/httpClient";
import type { AuthUser } from "@/frontend/types";

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { user: currentUser } = await authApi.me();
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    void refresh().finally(() => setLoading(false));
  }, [refresh]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { user: loggedInUser } = await authApi.login(email, password);
      setUser(loggedInUser);
      router.push("/");
      router.refresh();
    },
    [router]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const { user: newUser } = await authApi.register(name, email, password);
      setUser(newUser);
      router.push("/");
      router.refresh();
    },
    [router]
  );

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    router.push("/login");
    router.refresh();
  }, [router]);

  return { user, loading, login, register, logout, refresh };
}

export function getAuthErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}
