import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { ValidationError } from './errorHandler';

// Validation middleware factory
export const validate = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errorMessages = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        }));

        throw new ValidationError(
          `Validation failed: ${errorMessages.map((e) => e.message).join(', ')}`
        );
      }
      next(error);
    }
  };
};

// Common validation schemas
export const commonSchemas = {
  // UUID validation
  uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,

  // Email validation
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

  // Password validation (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,

  // Phone number validation
  phone: /^\+?[\d\s-]{10,}$/,

  // Slug validation (lowercase, alphanumeric, hyphens)
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
};

export default validate;
