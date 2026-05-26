import { prisma } from "@/db/client";
import type { INoteRepository } from "@/backend/domain/repositories";
import type { CreateNoteInput, UpdateNoteInput } from "@/backend/domain/types";

export class PrismaNoteRepository implements INoteRepository {
  findById(id: string, userId: string) {
    return prisma.note.findFirst({
      where: { id, folder: { userId } },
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
      where: { id, folder: { userId } },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.content !== undefined && { content: input.content }),
        ...(input.tags !== undefined && { tags: input.tags }),
        ...(input.folderId !== undefined && { folderId: input.folderId }),
      },
    });
  }

  async delete(id: string, userId: string) {
    await prisma.note.delete({
      where: { id, folder: { userId } },
    });
  }
}
