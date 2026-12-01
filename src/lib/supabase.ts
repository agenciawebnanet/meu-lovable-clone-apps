import { createClient } from '@supabase/supabase-js';

var url = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
var key = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export var isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export var supabase = createClient(url, key);
