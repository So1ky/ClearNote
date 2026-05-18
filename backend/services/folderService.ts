import { prisma } from "@/db/client";

export async function ensureDefaultFolder() {
  const count = await prisma.folder.count();
  if (count === 0) {
    await prisma.folder.create({ data: { name: "기본" } });
  }
}

export async function listFolders() {
  await ensureDefaultFolder();
  return prisma.folder.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      notes: { orderBy: { updatedAt: "desc" } },
    },
  });
}

export async function createFolder(name: string) {
  return prisma.folder.create({ data: { name } });
}

export async function updateFolder(id: string, name: string) {
  return prisma.folder.update({
    where: { id },
    data: { name },
  });
}

export async function deleteFolder(id: string) {
  return prisma.folder.delete({ where: { id } });
}
