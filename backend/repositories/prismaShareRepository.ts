import { prisma } from "@/db/client";
import type { IShareRepository } from "@/backend/domain/repositories";

export class PrismaShareRepository implements IShareRepository {
  listMembers(noteId: string) {
    return prisma.noteMember.findMany({
      where: { noteId },
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: "asc" },
    });
  }

  findMember(noteId: string, userId: string) {
    return prisma.noteMember.findUnique({
      where: { noteId_userId: { noteId, userId } },
    });
  }

  addMember(noteId: string, userId: string, role: string) {
    return prisma.noteMember.upsert({
      where: { noteId_userId: { noteId, userId } },
      create: { noteId, userId, role },
      update: { role },
    });
  }

  removeMember(noteId: string, userId: string) {
    return prisma.noteMember.delete({
      where: { noteId_userId: { noteId, userId } },
    });
  }

  findInviteByToken(token: string) {
    return prisma.noteInvite.findUnique({
      where: { token },
      include: { note: { select: { id: true, title: true, deletedAt: true } } },
    });
  }

  findPendingInvite(noteId: string, email: string) {
    return prisma.noteInvite.findUnique({
      where: { noteId_email: { noteId, email } },
    });
  }

  createInvite(input: {
    noteId: string;
    email: string;
    token: string;
    role: string;
    invitedBy: string;
    expiresAt: Date;
  }) {
    return prisma.noteInvite.create({ data: input });
  }

  markInviteAccepted(id: string) {
    return prisma.noteInvite.update({
      where: { id },
      data: { acceptedAt: new Date() },
    });
  }

  listPendingInvites(noteId: string) {
    return prisma.noteInvite.findMany({
      where: { noteId, acceptedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });
  }
}
