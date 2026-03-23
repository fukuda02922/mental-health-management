import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const supabaseUrl = (Constants.expoConfig?.extra?.supabaseUrl as string) || 'https://placeholder.supabase.co';
const supabaseAnonKey = (Constants.expoConfig?.extra?.supabaseAnonKey as string) || 'placeholder-anon-key';

// Supabase未設定時はダミークライアント（オンボーディング中はSupabaseを使わない）
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
