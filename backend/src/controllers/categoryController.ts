import { Request, Response, NextFunction } from 'express';
import { db } from '../config/database';
import { asyncHandler, NotFoundError } from '../middleware/errorHandler';
import { Category, CreateCategoryDTO, UpdateCategoryDTO } from '../types';
import { logger } from '../utils/logger';

// Get all categories
export const getCategories = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { data: categories, error } = await db.query<Category>('categories', {
    filters: { is_active: true },
    orderBy: { column: 'sort_order', ascending: true },
  });

  if (error) {
    logger.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }

  res.json({
    success: true,
    data: categories || [],
  });
});

// Get category by ID or slug
export const getCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Try to get by ID first
  let { data: category, error } = await db.getById<Category>('categories', id);

  // If not found by ID, try by slug
  if (!category) {
    const { data: categories } = await db.query<Category>('categories', {
      filters: { slug: id },
      limit: 1,
    });
    category = categories?.[0] || null;
  }

  if (!category) {
    throw new NotFoundError('Category not found');
  }

  if (!category.is_active) {
    throw new NotFoundError('Category not found');
  }

  res.json({
    success: true,
    data: category,
  });
});

// Get subcategories
export const getSubcategories = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { parentId } = req.params;

  const { data: categories, error } = await db.query<Category>('categories', {
    filters: { parent_id: parentId, is_active: true },
    orderBy: { column: 'sort_order', ascending: true },
  });

  if (error) {
    logger.error('Error fetching subcategories:', error);
    throw new Error('Failed to fetch subcategories');
  }

  res.json({
    success: true,
    data: categories || [],
  });
});

// Create category (admin only)
export const createCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const categoryData: CreateCategoryDTO = req.body;

  const { data: category, error } = await db.insert<Category>('categories', {
    name: categoryData.name,
    slug: categoryData.slug,
    description: categoryData.description,
    thumbnail_url: categoryData.thumbnail_url,
    parent_id: categoryData.parent_id,
    sort_order: categoryData.sort_order || 0,
  });

  if (error || !category) {
    logger.error('Error creating category:', error);
    throw new Error('Failed to create category');
  }

  res.status(201).json({
    success: true,
    data: category,
    message: 'Category created successfully',
  });
});

// Update category (admin only)
export const updateCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const updateData: UpdateCategoryDTO = req.body;

  // Check if category exists
  const { data: existingCategory } = await db.getById<Category>('categories', id);
  if (!existingCategory) {
    throw new NotFoundError('Category not found');
  }

  const { data: category, error } = await db.update<Category>('categories', id, {
    ...updateData,
    updated_at: new Date(),
  });

  if (error || !category) {
    logger.error('Error updating category:', error);
    throw new Error('Failed to update category');
  }

  res.json({
    success: true,
    data: category,
    message: 'Category updated successfully',
  });
});

// Delete category (admin only)
export const deleteCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  // Check if category exists
  const { data: existingCategory } = await db.getById<Category>('categories', id);
  if (!existingCategory) {
    throw new NotFoundError('Category not found');
  }

  // Soft delete (set is_active to false)
  const { error } = await db.update<Category>('categories', id, {
    is_active: false,
    updated_at: new Date(),
  });

  if (error) {
    logger.error('Error deleting category:', error);
    throw new Error('Failed to delete category');
  }

  res.json({
    success: true,
    message: 'Category deleted successfully',
  });
});

export default {
  getCategories,
  getCategory,
  getSubcategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
