"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { shareApi } from "@/frontend/api/shareApi";
import { useAuth } from "@/frontend/hooks/useAuth";
import { getAuthErrorMessage } from "@/frontend/hooks/useAuth";

export default function InvitePage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleAccept() {
    setError("");
    setSubmitting(true);
    try {
      const result = await shareApi.acceptInvite(params.token);
      router.push(`/?note=${result.noteId}`);
      router.refresh();
    } catch (err) {
      setError(getAuthErrorMessage(err, "초대 수락에 실패했습니다."));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        불러오는 중…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">노트 초대</h1>
          <p className="mt-2 text-sm text-slate-500">초대를 수락하려면 먼저 로그인해 주세요.</p>
          <button
            type="button"
            onClick={() => router.push(`/login?from=/invite/${params.token}`)}
            className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            로그인하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">노트 초대</h1>
        <p className="mt-2 text-sm text-slate-500">
          {user.email} 계정으로 공유 노트 초대를 수락합니다.
        </p>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleAccept()}
          className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? "처리 중…" : "초대 수락"}
        </button>
      </div>
    </div>
  );
}
