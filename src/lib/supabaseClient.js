import { createClient } from '@supabase/supabase-js';

// Debug: Log all Vite environment variables
console.log('Supabase Config:', {
    url: import.meta.env.VITE_SUPABASE_URL,
    keyExists: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
    mode: import.meta.env.MODE,
    prod: import.meta.env.PROD,
    allEnvKeys: Object.keys(import.meta.env)
});

// Configuration from user/env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
    console.error('Supabase URL is missing!');
}

if (!supabaseAnonKey) {
    console.error('Supabase Anon Key is missing!');
}

export const supabase = createClient(
    supabaseUrl || '',
    supabaseAnonKey || ''
);
