import { prisma } from "@/db/client";
import type { INoteRepository } from "@/backend/domain/repositories";
import type { CreateNoteInput, UpdateNoteInput } from "@/backend/domain/types";
import { accessibleNoteWhere, requireNoteAccess } from "@/backend/lib/noteAccess";

export class PrismaNoteRepository implements INoteRepository {
  findById(id: string, userId: string) {
    return prisma.note.findFirst({
      where: { id, ...accessibleNoteWhere(userId) },
      include: {
        folder: { select: { userId: true, name: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
  }

  findOwnedById(id: string, userId: string) {
    return prisma.note.findFirst({
      where: { id, deletedAt: null, folder: { userId } },
    });
  }

  findShared(userId: string) {
    return prisma.note.findMany({
      where: {
        deletedAt: null,
        members: { some: { userId } },
        folder: { userId: { not: userId } },
      },
      orderBy: { updatedAt: "desc" },
      include: {
        folder: { select: { name: true, userId: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
  }

  findTrashed(userId: string) {
    return prisma.note.findMany({
      where: { deletedAt: { not: null }, folder: { userId } },
      orderBy: { deletedAt: "desc" },
      include: { folder: { select: { name: true } } },
    });
  }

  async create(input: CreateNoteInput, userId: string) {
    const folder = await prisma.folder.findFirst({
      where: { id: input.folderId, userId },
    });
    if (!folder) {
      throw new Error("Folder not found");
    }

    return prisma.note.create({
      data: {
        folderId: input.folderId,
        title: input.title ?? "",
        content: input.content ?? "",
        tags: input.tags ?? "",
      },
    });
  }

  async update(id: string, input: UpdateNoteInput, userId: string) {
    await requireNoteAccess(id, userId, "editor");

    return prisma.note.update({
      where: { id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.content !== undefined && { content: input.content }),
        ...(input.tags !== undefined && { tags: input.tags }),
        ...(input.folderId !== undefined && { folderId: input.folderId }),
      },
    });
  }

  async saveCollabState(id: string, yjsState: Uint8Array, content: string) {
    await prisma.note.update({
      where: { id },
      data: { yjsState: Buffer.from(yjsState), content },
    });
  }

  getCollabDocument(id: string) {
    return prisma.note.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, content: true, yjsState: true },
    }).then((note) =>
      note
        ? {
            ...note,
            yjsState: note.yjsState ? new Uint8Array(note.yjsState) : null,
          }
        : null
    );
  }

  async softDelete(id: string, userId: string) {
    await requireNoteAccess(id, userId, "owner");

    await prisma.note.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  restore(id: string, userId: string) {
    return prisma.note.update({
      where: { id, deletedAt: { not: null }, folder: { userId } },
      data: { deletedAt: null },
    });
  }

  async permanentDelete(id: string, userId: string) {
    await prisma.note.delete({
      where: { id, deletedAt: { not: null }, folder: { userId } },
    });
  }
}
