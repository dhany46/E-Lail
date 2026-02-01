import { createClient } from '@supabase/supabase-js';

// Debug: Log removed for production cleanliness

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
