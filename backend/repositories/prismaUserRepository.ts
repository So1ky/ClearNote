import { prisma } from "@/db/client";
import type { IUserRepository } from "@/backend/domain/repositories";

export class PrismaUserRepository implements IUserRepository {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  }

  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  create(input: { email: string; name: string; password: string }) {
    return prisma.user.create({
      data: {
        email: input.email.toLowerCase(),
        name: input.name.trim(),
        password: input.password,
      },
    });
  }
}
