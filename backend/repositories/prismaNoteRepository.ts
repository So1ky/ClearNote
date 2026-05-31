import { prisma } from "@/db/client";
import type { INoteRepository } from "@/backend/domain/repositories";
import type { CreateNoteInput, UpdateNoteInput } from "@/backend/domain/types";

const activeNoteFilter = { deletedAt: null };

export class PrismaNoteRepository implements INoteRepository {
  findById(id: string, userId: string) {
    return prisma.note.findFirst({
      where: { id, deletedAt: null, folder: { userId } },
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

  update(id: string, input: UpdateNoteInput, userId: string) {
    return prisma.note.update({
      where: { id, deletedAt: null, folder: { userId } },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.content !== undefined && { content: input.content }),
        ...(input.tags !== undefined && { tags: input.tags }),
        ...(input.folderId !== undefined && { folderId: input.folderId }),
      },
    });
  }

  async softDelete(id: string, userId: string) {
    const note = await prisma.note.findFirst({
      where: { id, deletedAt: null, folder: { userId } },
    });
    if (!note) throw new Error("Note not found");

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
