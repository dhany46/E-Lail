

import { createClient } from '@supabase/supabase-js';

// Configuration from user/env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('CRITICAL: Supabase configuration is missing in environment variables!', {
        hasUrl: !!supabaseUrl,
        hasKey: !!supabaseAnonKey
    });
}

export const supabase = createClient(
    supabaseUrl || '',
    supabaseAnonKey || ''
);
