import { createClient } from '@supabase/supabase-js';

// ------------------------------------------------------------------
// CONFIGURATION: CONNECT YOUR SUPABASE DATABASE
// Override via .env: SUPABASE_URL and SUPABASE_ANON_KEY
// ------------------------------------------------------------------

const supabaseUrl = import.meta.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.SUPABASE_ANON_KEY;

// ------------------------------------------------------------------

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Checks if the user has replaced the placeholders with real keys
export const isSupabaseConfigured = () => {
    // Returns true if the URL looks like a valid Supabase URL and isn't the generic placeholder
    return supabaseUrl.startsWith('https://') &&
           !supabaseUrl.includes('YOUR_SUPABASE_PROJECT_URL');
};
