import { prisma } from "@/db/client";
import type { IFolderRepository } from "@/backend/domain/repositories";

export class PrismaFolderRepository implements IFolderRepository {
  count() {
    return prisma.folder.count();
  }

  findAllWithNotes() {
    return prisma.folder.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        notes: { orderBy: { updatedAt: "desc" } },
      },
    });
  }

  create(name: string) {
    return prisma.folder.create({ data: { name } });
  }

  update(id: string, name: string) {
    return prisma.folder.update({
      where: { id },
      data: { name },
    });
  }

  async delete(id: string) {
    await prisma.folder.delete({ where: { id } });
  }
}
