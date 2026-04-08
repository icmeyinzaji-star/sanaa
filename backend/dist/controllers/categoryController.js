"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteCategory = exports.updateCategory = exports.createCategory = exports.getSubcategories = exports.getCategory = exports.getCategories = void 0;
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const logger_1 = require("../utils/logger");
exports.getCategories = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { data: categories, error } = await database_1.db.query('categories', {
        filters: { is_active: true },
        orderBy: { column: 'sort_order', ascending: true },
    });
    if (error) {
        logger_1.logger.error('Error fetching categories:', error);
        throw new Error('Failed to fetch categories');
    }
    res.json({
        success: true,
        data: categories || [],
    });
});
exports.getCategory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    let { data: category, error } = await database_1.db.getById('categories', id);
    if (!category) {
        const { data: categories } = await database_1.db.query('categories', {
            filters: { slug: id },
            limit: 1,
        });
        category = categories?.[0] || null;
    }
    if (!category) {
        throw new errorHandler_1.NotFoundError('Category not found');
    }
    if (!category.is_active) {
        throw new errorHandler_1.NotFoundError('Category not found');
    }
    res.json({
        success: true,
        data: category,
    });
});
exports.getSubcategories = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { parentId } = req.params;
    const { data: categories, error } = await database_1.db.query('categories', {
        filters: { parent_id: parentId, is_active: true },
        orderBy: { column: 'sort_order', ascending: true },
    });
    if (error) {
        logger_1.logger.error('Error fetching subcategories:', error);
        throw new Error('Failed to fetch subcategories');
    }
    res.json({
        success: true,
        data: categories || [],
    });
});
exports.createCategory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const categoryData = req.body;
    const { data: category, error } = await database_1.db.insert('categories', {
        name: categoryData.name,
        slug: categoryData.slug,
        description: categoryData.description,
        thumbnail_url: categoryData.thumbnail_url,
        parent_id: categoryData.parent_id,
        sort_order: categoryData.sort_order || 0,
    });
    if (error || !category) {
        logger_1.logger.error('Error creating category:', error);
        throw new Error('Failed to create category');
    }
    res.status(201).json({
        success: true,
        data: category,
        message: 'Category created successfully',
    });
});
exports.updateCategory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    const updateData = req.body;
    const { data: existingCategory } = await database_1.db.getById('categories', id);
    if (!existingCategory) {
        throw new errorHandler_1.NotFoundError('Category not found');
    }
    const { data: category, error } = await database_1.db.update('categories', id, {
        ...updateData,
        updated_at: new Date(),
    });
    if (error || !category) {
        logger_1.logger.error('Error updating category:', error);
        throw new Error('Failed to update category');
    }
    res.json({
        success: true,
        data: category,
        message: 'Category updated successfully',
    });
});
exports.deleteCategory = (0, errorHandler_1.asyncHandler)(async (req, res, next) => {
    const { id } = req.params;
    const { data: existingCategory } = await database_1.db.getById('categories', id);
    if (!existingCategory) {
        throw new errorHandler_1.NotFoundError('Category not found');
    }
    const { error } = await database_1.db.update('categories', id, {
        is_active: false,
        updated_at: new Date(),
    });
    if (error) {
        logger_1.logger.error('Error deleting category:', error);
        throw new Error('Failed to delete category');
    }
    res.json({
        success: true,
        message: 'Category deleted successfully',
    });
});
exports.default = {
    getCategories: exports.getCategories,
    getCategory: exports.getCategory,
    getSubcategories: exports.getSubcategories,
    createCategory: exports.createCategory,
    updateCategory: exports.updateCategory,
    deleteCategory: exports.deleteCategory,
};
//# sourceMappingURL=categoryController.js.map