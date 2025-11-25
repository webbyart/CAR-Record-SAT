import { createClient } from '@supabase/supabase-js';

// NOTE: in a real app, these are in .env
// For this demo code generator, we assume process.env is populated or user replaces these.
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper for Mock Data if Supabase isn't connected
export const isMockMode = !process.env.SUPABASE_URL; 
