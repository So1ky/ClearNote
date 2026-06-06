import { prisma } from "@/db/client";
import type { IImageRepository } from "@/backend/domain/repositories";

export class PrismaImageRepository implements IImageRepository {
  findById(id: string) {
    return prisma.image.findUnique({ where: { id } });
  }

  create(input: { userId: string; mimeType: string; noteId?: string }) {
    return prisma.image.create({ data: input });
  }
}
