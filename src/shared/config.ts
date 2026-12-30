/**
 * Where the shared database is, from .env.production. Both values are meant to be public:
 * the rules in supabase/schema.sql decide who can see or change anything.
 * Without them, the app runs on one device only.
 */
const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const key: string | undefined = import.meta.env.VITE_SUPABASE_KEY;

export const sharedDatabase = url && key ? { url, key } : null;
