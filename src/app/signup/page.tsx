"use client";

import { AuthForm } from "@/frontend/components/AuthForm";
import { useAuth } from "@/frontend/hooks/useAuth";

export default function SignupPage() {
  const { register } = useAuth();

  return (
    <AuthForm
      mode="signup"
      onSubmit={async ({ name, email, password }) => {
        await register(name ?? "", email, password);
      }}
    />
  );
}
