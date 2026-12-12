import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class CategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllByUser(id: string) {
    return await this.prisma.category.findMany({
      where: { userId: id, deletedAt: null },
      omit: { deletedAt: true },
    });
  }

  async findById(id: string, userId: string) {
    return this.prisma.category.findFirst({
      where: { id, userId, deletedAt: null },
      omit: { deletedAt: true },
    });
  }

  async findByActiveName(userId: string, name: string) {
    return this.prisma.category.findFirst({
      where: {
        userId,
        deletedAt: null,
        name: { equals: name, mode: 'insensitive'}
      },
    });
  }

  async createCategory(data: { name: string; description?: string; userId: string }) {
    return await this.prisma.category.create({
      data,
    });
  }

  async updateCategory(id: string, data: { name?: string; description?: string }, userId: string) {
    return await this.prisma.category.update({
      where: { id, userId },
      data,
    });
  }

  async deleteCategory(id: string, userId: string) {
    return await this.prisma.category.update({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });
  }
}
