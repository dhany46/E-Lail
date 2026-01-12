
import { createClient } from '@supabase/supabase-js';

// Configuration from user/env
const supabaseUrl = 'https://dxgsaqjdhrqdphbygynz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z3NhcWpkaHJxZHBoYnlneW56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgyNDI5NjAsImV4cCI6MjA4MzgxODk2MH0.hlMhjhkylpI3aA_VezZM4zWsDo08Fn8L4vkLi3LFDak';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
