import { createClient } from '@supabase/supabase-js';
import { config } from './index';

// Create Supabase client with service role key for backend operations
export const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Create Supabase client with anon key for public operations
export const supabasePublic = createClient(
  config.supabase.url,
  config.supabase.anonKey
);

// Database helper functions
export const db = {
  // Generic query function
  async query<T>(
    table: string,
    options?: {
      select?: string;
      filters?: Record<string, unknown>;
      orderBy?: { column: string; ascending?: boolean };
      limit?: number;
      offset?: number;
    }
  ): Promise<{ data: T[] | null; error: Error | null }> {
    let query = supabase.from(table).select(options?.select || '*');

    if (options?.filters) {
      Object.entries(options.filters).forEach(([key, value]) => {
        query = query.eq(key, value);
      });
    }

    if (options?.orderBy) {
      query = query.order(options.orderBy.column, {
        ascending: options.orderBy.ascending ?? true,
      });
    }

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }

    const { data, error } = await query;
    return { data: data as T[] | null, error };
  },

  // Get single record by ID
  async getById<T>(
    table: string,
    id: string,
    select?: string
  ): Promise<{ data: T | null; error: Error | null }> {
    const { data, error } = await supabase
      .from(table)
      .select(select || '*')
      .eq('id', id)
      .single();
    return { data: data as T | null, error };
  },

  // Insert record
  async insert<T>(
    table: string,
    data: Partial<T>
  ): Promise<{ data: T | null; error: Error | null }> {
    const { data: result, error } = await supabase
      .from(table)
      .insert(data)
      .select()
      .single();
    return { data: result as T | null, error };
  },

  // Insert multiple records
  async insertMany<T>(
    table: string,
    data: Partial<T>[]
  ): Promise<{ data: T[] | null; error: Error | null }> {
    const { data: result, error } = await supabase
      .from(table)
      .insert(data)
      .select();
    return { data: result as T[] | null, error };
  },

  // Update record
  async update<T>(
    table: string,
    id: string,
    data: Partial<T>
  ): Promise<{ data: T | null; error: Error | null }> {
    const { data: result, error } = await supabase
      .from(table)
      .update(data)
      .eq('id', id)
      .select()
      .single();
    return { data: result as T | null, error };
  },

  // Delete record
  async delete(
    table: string,
    id: string
  ): Promise<{ error: Error | null }> {
    const { error } = await supabase.from(table).delete().eq('id', id);
    return { error };
  },

  // Upsert record
  async upsert<T>(
    table: string,
    data: Partial<T>
  ): Promise<{ data: T | null; error: Error | null }> {
    const { data: result, error } = await supabase
      .from(table)
      .upsert(data)
      .select()
      .single();
    return { data: result as T | null, error };
  },

  // Count records
  async count(
    table: string,
    filters?: Record<string, unknown>
  ): Promise<{ count: number | null; error: Error | null }> {
    let query = supabase.from(table).select('*', { count: 'exact', head: true });

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        query = query.eq(key, value);
      });
    }

    const { count, error } = await query;
    return { count, error };
  },

  // Search records
  async search<T>(
    table: string,
    column: string,
    searchTerm: string,
    options?: {
      select?: string;
      limit?: number;
    }
  ): Promise<{ data: T[] | null; error: Error | null }> {
    const { data, error } = await supabase
      .from(table)
      .select(options?.select || '*')
      .ilike(column, `%${searchTerm}%`)
      .limit(options?.limit || 10);
    return { data: data as T[] | null, error };
  },
};

export default db;
