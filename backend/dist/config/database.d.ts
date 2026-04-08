export declare const supabase: import("@supabase/supabase-js").SupabaseClient<any, "public", "public", any, any>;
export declare const supabasePublic: import("@supabase/supabase-js").SupabaseClient<any, "public", "public", any, any>;
export declare const db: {
    query<T>(table: string, options?: {
        select?: string;
        filters?: Record<string, unknown>;
        orderBy?: {
            column: string;
            ascending?: boolean;
        };
        limit?: number;
        offset?: number;
    }): Promise<{
        data: T[] | null;
        error: Error | null;
    }>;
    getById<T>(table: string, id: string, select?: string): Promise<{
        data: T | null;
        error: Error | null;
    }>;
    insert<T>(table: string, data: Partial<T>): Promise<{
        data: T | null;
        error: Error | null;
    }>;
    insertMany<T>(table: string, data: Partial<T>[]): Promise<{
        data: T[] | null;
        error: Error | null;
    }>;
    update<T>(table: string, id: string, data: Partial<T>): Promise<{
        data: T | null;
        error: Error | null;
    }>;
    delete(table: string, id: string): Promise<{
        error: Error | null;
    }>;
    upsert<T>(table: string, data: Partial<T>): Promise<{
        data: T | null;
        error: Error | null;
    }>;
    count(table: string, filters?: Record<string, unknown>): Promise<{
        count: number | null;
        error: Error | null;
    }>;
    search<T>(table: string, column: string, searchTerm: string, options?: {
        select?: string;
        limit?: number;
    }): Promise<{
        data: T[] | null;
        error: Error | null;
    }>;
};
export default db;
//# sourceMappingURL=database.d.ts.map