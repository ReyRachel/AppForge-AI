import { createClient } from '@supabase/supabase-js';

// Expo automatically loads EXPO_PUBLIC_* env vars
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

console.log('🔧 Supabase Config:', {
  url: supabaseUrl,
  keyLength: supabaseAnonKey.length,
  urlValid: supabaseUrl.includes('supabase.co')
});

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ChatHistory {
  id: string;
  title: string;
  timestamp: string;
  created_at: string;
}
