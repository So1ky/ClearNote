import { apiRequest } from "@/frontend/api/httpClient";
import type { AuthUser } from "@/frontend/types";

export const authApi = {
  me() {
    return apiRequest<{ user: AuthUser }>("/api/auth/me");
  },

  login(email: string, password: string) {
    return apiRequest<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  register(name: string, email: string, password: string) {
    return apiRequest<{ user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },

  logout() {
    return apiRequest<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
  },
};
