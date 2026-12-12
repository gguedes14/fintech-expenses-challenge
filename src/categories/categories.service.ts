import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoriesRepository } from './categories.repository';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  async getAllCategoriesByUser(userId: string) {
    return await this.categoriesRepository.findAllByUser(userId);
  }

  async getCategoryById(id: string, userId: string) {
    const category = await this.categoriesRepository.findById(id, userId);

    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    return category;
  }

  async createCategory(data: CreateCategoryDto, userId: string) {
    return await this.categoriesRepository.createCategory({ ...data, userId });
  }

  async updateCategory(id: string, data: UpdateCategoryDto, userId: string) {
    return await this.categoriesRepository.updateCategory(id, data, userId);
  }

  async deleteCategory(id: string, userId: string) {
    return await this.categoriesRepository.deleteCategory(id, userId);
  }
}
