import { prisma } from "@/db/client";
import type { IImageRepository } from "@/backend/domain/repositories";

export class PrismaImageRepository implements IImageRepository {
  findById(id: string, userId: string) {
    return prisma.image.findFirst({
      where: { id, userId },
    });
  }

  create(input: { userId: string; mimeType: string }) {
    return prisma.image.create({ data: input });
  }
}
