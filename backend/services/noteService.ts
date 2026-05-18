import { prisma } from "@/db/client";

export async function getNote(id: string) {
  return prisma.note.findUnique({ where: { id } });
}

export async function createNote(data: {
  folderId: string;
  title?: string;
  content?: string;
  tags?: string;
}) {
  return prisma.note.create({
    data: {
      folderId: data.folderId,
      title: data.title?.trim() || "제목 없음",
      content: data.content ?? "",
      tags: data.tags ?? "",
    },
  });
}

export async function updateNote(
  id: string,
  data: {
    title?: string;
    content?: string;
    tags?: string;
    folderId?: string;
  }
) {
  return prisma.note.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.content !== undefined && { content: data.content }),
      ...(data.tags !== undefined && { tags: data.tags }),
      ...(data.folderId !== undefined && { folderId: data.folderId }),
    },
  });
}

export async function deleteNote(id: string) {
  return prisma.note.delete({ where: { id } });
}
