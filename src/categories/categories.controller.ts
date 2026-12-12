import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  Patch,
  Delete,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { JwtAuthGuard, type JwtPayload } from '../auth/guard/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  async getAllCategoriesByUser(@CurrentUser() user: JwtPayload) {
    return this.categoriesService.getAllCategoriesByUser(user.sub);
  }

  @Get(':categoryId')
  async getCategoryById(
    @CurrentUser() user: JwtPayload,
    @Param('categoryId') categoryId: string,
  ) {
    return this.categoriesService.getCategoryById(categoryId, user.sub);
  }

  @Post('create')
  async createCategory(
    @CurrentUser() user: JwtPayload,
    @Body() createCategoryDto: CreateCategoryDto,
  ) {
    return this.categoriesService.createCategory(
      createCategoryDto,
      user.sub,
    );
  }

  @Patch('update/:categoryId')
  async updateCategory(
    @CurrentUser() user: JwtPayload,
    @Param('categoryId') categoryId: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.updateCategory(
      categoryId,
      updateCategoryDto,
      user.sub,
    );
  }

  @Delete('delete/:categoryId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteCategory(
    @CurrentUser() user: JwtPayload,
    @Param('categoryId') categoryId: string,
  ) {
    return this.categoriesService.deleteCategory(categoryId, user.sub);
  }
}
