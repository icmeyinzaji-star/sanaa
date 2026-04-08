"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = exports.supabasePublic = exports.supabase = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const index_1 = require("./index");
exports.supabase = (0, supabase_js_1.createClient)(index_1.config.supabase.url, index_1.config.supabase.serviceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});
exports.supabasePublic = (0, supabase_js_1.createClient)(index_1.config.supabase.url, index_1.config.supabase.anonKey);
exports.db = {
    async query(table, options) {
        let query = exports.supabase.from(table).select(options?.select || '*');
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
        return { data: data, error };
    },
    async getById(table, id, select) {
        const { data, error } = await exports.supabase
            .from(table)
            .select(select || '*')
            .eq('id', id)
            .single();
        return { data: data, error };
    },
    async insert(table, data) {
        const { data: result, error } = await exports.supabase
            .from(table)
            .insert(data)
            .select()
            .single();
        return { data: result, error };
    },
    async insertMany(table, data) {
        const { data: result, error } = await exports.supabase
            .from(table)
            .insert(data)
            .select();
        return { data: result, error };
    },
    async update(table, id, data) {
        const { data: result, error } = await exports.supabase
            .from(table)
            .update(data)
            .eq('id', id)
            .select()
            .single();
        return { data: result, error };
    },
    async delete(table, id) {
        const { error } = await exports.supabase.from(table).delete().eq('id', id);
        return { error };
    },
    async upsert(table, data) {
        const { data: result, error } = await exports.supabase
            .from(table)
            .upsert(data)
            .select()
            .single();
        return { data: result, error };
    },
    async count(table, filters) {
        let query = exports.supabase.from(table).select('*', { count: 'exact', head: true });
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                query = query.eq(key, value);
            });
        }
        const { count, error } = await query;
        return { count, error };
    },
    async search(table, column, searchTerm, options) {
        const { data, error } = await exports.supabase
            .from(table)
            .select(options?.select || '*')
            .ilike(column, `%${searchTerm}%`)
            .limit(options?.limit || 10);
        return { data: data, error };
    },
};
exports.default = exports.db;
//# sourceMappingURL=database.js.map