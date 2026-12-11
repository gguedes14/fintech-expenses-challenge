import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class CategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAllByUser(id: string) {
    return await this.prisma.category.findMany({
      where: { userId: id },
      omit: { deletedAt: true },
    });
  }

  async findById(id: string) {
    return await this.prisma.category.findUnique({
      where: { id },
      omit: { deletedAt: true },
    });
  }

  async createCategory(data: { name: string; description?: string; userId: string }) {
    return await this.prisma.category.create({
      data,
    });
  }

  async updateCategory(id: string, data: { name?: string; description?: string }) {
    return await this.prisma.category.update({
      where: { id },
      data,
    });
  }

  async deleteCategory(id: string) {
    return await this.prisma.category.delete({
      where: { id },
    });
  }
}
