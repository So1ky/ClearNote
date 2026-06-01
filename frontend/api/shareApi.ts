import { apiRequest } from "./httpClient";
import type { NoteSummary, ShareRole } from "@/frontend/types";

export interface ShareMember {
  id: string;
  role: string;
  user: { id: string; name: string; email: string };
}

export interface PendingInvite {
  id: string;
  email: string;
  role: string;
  token: string;
  expiresAt: string;
}

export const shareApi = {
  listMembers(noteId: string) {
    return apiRequest<{ members: ShareMember[]; invites: PendingInvite[] }>(
      `/api/notes/${noteId}/members`
    );
  },

  invite(noteId: string, email: string, role: ShareRole = "editor") {
    return apiRequest<{ type: "member" | "invite"; inviteUrl?: string }>(
      `/api/notes/${noteId}/members`,
      {
        method: "POST",
        body: JSON.stringify({ email, role }),
      }
    );
  },

  removeMember(noteId: string, userId: string) {
    return apiRequest<{ ok: boolean }>(`/api/notes/${noteId}/members/${userId}`, {
      method: "DELETE",
    });
  },

  acceptInvite(token: string) {
    return apiRequest<{ noteId: string; noteTitle: string }>(
      `/api/invites/${token}/accept`,
      { method: "POST" }
    );
  },

  listShared() {
    return apiRequest<NoteSummary[]>("/api/notes/shared");
  },
};
