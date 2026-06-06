import { randomUUID } from "crypto";
import type { INoteRepository, IShareRepository, IUserRepository } from "@/backend/domain/repositories";
import type { ShareRole } from "@/backend/domain/types";
import { requireNoteAccess } from "@/backend/lib/noteAccess";

const INVITE_TTL_DAYS = 7;

/** SRP: 노트 공유·초대 로직 */
export class ShareService {
  constructor(
    private readonly shares: IShareRepository,
    private readonly users: IUserRepository,
    private readonly notes: INoteRepository
  ) {}

  async listMembers(noteId: string, requesterId: string) {
    await requireNoteAccess(noteId, requesterId, "owner");
    const members = await this.shares.listMembers(noteId);
    const invites = await this.shares.listPendingInvites(noteId);
    return { members, invites };
  }

  async invite(noteId: string, email: string, role: ShareRole, inviterId: string) {
    await requireNoteAccess(noteId, inviterId, "owner");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail.includes("@")) {
      throw new Error("올바른 이메일 형식이 아닙니다.");
    }

    const existingUser = await this.users.findByEmail(normalizedEmail);
    if (existingUser) {
      if (existingUser.id === inviterId) {
        throw new Error("본인에게는 초대할 수 없습니다.");
      }

      await this.shares.addMember(noteId, existingUser.id, role);
      return {
        type: "member" as const,
        member: existingUser,
      };
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);

    const invite = await this.shares.createInvite({
      noteId,
      email: normalizedEmail,
      token,
      role,
      invitedBy: inviterId,
      expiresAt,
    });

    return {
      type: "invite" as const,
      invite,
      inviteUrl: `/invite/${token}`,
    };
  }

  async removeMember(noteId: string, memberUserId: string, requesterId: string) {
    await requireNoteAccess(noteId, requesterId, "owner");
    await this.shares.removeMember(noteId, memberUserId);
  }

  async acceptInvite(token: string, userId: string) {
    const invite = await this.shares.findInviteByToken(token);
    if (!invite || invite.acceptedAt) {
      throw new Error("유효하지 않은 초대입니다.");
    }
    if (invite.expiresAt < new Date()) {
      throw new Error("만료된 초대입니다.");
    }
    if (invite.note.deletedAt) {
      throw new Error("삭제된 노트입니다.");
    }

    const user = await this.users.findById(userId);
    if (!user || user.email.toLowerCase() !== invite.email.toLowerCase()) {
      throw new Error("초대받은 이메일 계정으로 로그인해 주세요.");
    }

    await this.shares.addMember(invite.noteId, userId, invite.role);
    await this.shares.markInviteAccepted(invite.id);

    return { noteId: invite.noteId, noteTitle: invite.note.title };
  }

  listSharedNotes(userId: string) {
    return this.notes.findShared(userId);
  }
}
