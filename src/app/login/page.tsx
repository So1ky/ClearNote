"use client";

import { AuthForm } from "@/frontend/components/AuthForm";
import { useAuth } from "@/frontend/hooks/useAuth";

export default function LoginPage() {
  const { login } = useAuth();

  return (
    <AuthForm
      mode="login"
      onSubmit={async ({ email, password }) => {
        await login(email, password);
      }}
    />
  );
}
