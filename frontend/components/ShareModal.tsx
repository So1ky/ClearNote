"use client";

import { useEffect, useState } from "react";
import { X, UserPlus } from "lucide-react";
import { shareApi, type ShareMember, type PendingInvite } from "@/frontend/api/shareApi";
import type { ShareRole } from "@/frontend/types";

interface ShareModalProps {
  noteId: string;
  noteTitle: string;
  open: boolean;
  onClose: () => void;
}

export function ShareModal({ noteId, noteTitle, open, onClose }: ShareModalProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ShareRole>("editor");
  const [members, setMembers] = useState<ShareMember[]>([]);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    void shareApi
      .listMembers(noteId)
      .then((data) => {
        setMembers(data.members);
        setInvites(data.invites);
      })
      .finally(() => setLoading(false));
  }, [open, noteId]);

  if (!open) return null;

  async function handleInvite(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      const result = await shareApi.invite(noteId, email, role);
      if (result.type === "member") {
        setMessage(`${email}님을 멤버로 추가했습니다.`);
      } else {
        const url = `${window.location.origin}${result.inviteUrl}`;
        setMessage(`초대 링크: ${url}`);
      }
      setEmail("");
      const data = await shareApi.listMembers(noteId);
      setMembers(data.members);
      setInvites(data.invites);
    } catch (err) {
      setError(err instanceof Error ? err.message : "초대에 실패했습니다.");
    }
  }

  async function handleRemove(userId: string) {
    await shareApi.removeMember(noteId, userId);
    const data = await shareApi.listMembers(noteId);
    setMembers(data.members);
    setInvites(data.invites);
  }

  const inputClass =
    "rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:border-accent";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">멤버 초대</h2>
            <p className="text-sm text-muted">{noteTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted hover:bg-surface-hover hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleInvite} className="space-y-3 border-b border-border px-5 py-4">
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="이메일 주소"
              required
              className={`flex-1 ${inputClass}`}
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as ShareRole)}
              className={inputClass}
            >
              <option value="editor">편집자</option>
              <option value="viewer">보기 전용</option>
            </select>
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:bg-accent-hover"
          >
            <UserPlus className="h-4 w-4" />
            초대하기
          </button>
          {message && <p className="break-all text-sm text-success">{message}</p>}
          {error && <p className="text-sm text-danger">{error}</p>}
        </form>

        <div className="max-h-64 overflow-y-auto px-5 py-4">
          {loading ? (
            <p className="text-sm text-muted">불러오는 중…</p>
          ) : (
            <>
              <p className="mb-2 text-xs font-medium uppercase text-muted">멤버</p>
              <ul className="space-y-2">
                {members.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between rounded-lg bg-surface px-3 py-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{member.user.name}</p>
                      <p className="text-xs text-muted">
                        {member.user.email} · {member.role === "editor" ? "편집자" : "보기 전용"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRemove(member.user.id)}
                      className="text-xs text-danger hover:opacity-80"
                    >
                      제거
                    </button>
                  </li>
                ))}
                {members.length === 0 && (
                  <li className="text-sm text-muted">아직 초대된 멤버가 없습니다.</li>
                )}
              </ul>

              {invites.length > 0 && (
                <>
                  <p className="mb-2 mt-4 text-xs font-medium uppercase text-muted">대기 중인 초대</p>
                  <ul className="space-y-2">
                    {invites.map((invite) => (
                      <li
                        key={invite.id}
                        className="rounded-lg border border-dashed border-border px-3 py-2 text-sm"
                      >
                        <p className="font-medium text-foreground">{invite.email}</p>
                        <p className="break-all text-xs text-muted">
                          {window.location.origin}/invite/{invite.token}
                        </p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
