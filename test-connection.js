
import { supabase } from './src/lib/supabaseClient.js';

async function testConnection() {
    console.log('Testing Supabase connection...');
    console.log('URL:', import.meta.env.VITE_SUPABASE_URL);

    const { data, error } = await supabase.from('profiles').select('count', { count: 'exact', head: true });

    if (error) {
        console.error('Connection failed:', error.message);
        process.exit(1);
    } else {
        console.log('Connection successful! Profiles count accessible.');
        process.exit(0);
    }
}

testConnection();
