
import { createClient } from '@supabase/supabase-js';

// Configuration from user/env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('Supabase Config:', {
    url: supabaseUrl,
    keyExists: !!supabaseAnonKey,
    env: import.meta.env
});

if (!supabaseUrl) {
    console.error('Supabase URL is missing!');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
