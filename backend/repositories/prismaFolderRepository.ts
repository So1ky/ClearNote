import { prisma } from "@/db/client";
import type { IFolderRepository } from "@/backend/domain/repositories";

export class PrismaFolderRepository implements IFolderRepository {
  count(userId: string) {
    return prisma.folder.count({ where: { userId } });
  }

  findAllWithNotes(userId: string) {
    return prisma.folder.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      include: {
        notes: {
          where: { deletedAt: null },
          orderBy: { updatedAt: "desc" },
        },
      },
    });
  }

  create(name: string, userId: string) {
    return prisma.folder.create({ data: { name, userId } });
  }

  update(id: string, name: string, userId: string) {
    return prisma.folder.update({
      where: { id, userId },
      data: { name },
    });
  }

  async delete(id: string, userId: string) {
    await prisma.folder.delete({ where: { id, userId } });
  }
}
