import { Request, Response, NextFunction } from 'express';
import { AnyZodObject } from 'zod';
export declare const validate: (schema: AnyZodObject) => (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const commonSchemas: {
    uuid: RegExp;
    email: RegExp;
    password: RegExp;
    phone: RegExp;
    slug: RegExp;
};
export default validate;
//# sourceMappingURL=validate.d.ts.map