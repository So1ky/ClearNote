import { prisma } from "@/db/client";
import type { INoteRepository } from "@/backend/domain/repositories";
import type { CreateNoteInput, UpdateNoteInput } from "@/backend/domain/types";

export class PrismaNoteRepository implements INoteRepository {
  findById(id: string) {
    return prisma.note.findUnique({ where: { id } });
  }

  create(input: CreateNoteInput) {
    return prisma.note.create({
      data: {
        folderId: input.folderId,
        title: input.title ?? "",
        content: input.content ?? "",
        tags: input.tags ?? "",
      },
    });
  }

  update(id: string, input: UpdateNoteInput) {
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

  async delete(id: string) {
    await prisma.note.delete({ where: { id } });
  }
}
