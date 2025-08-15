const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const SERVICE_KEY = process.env.SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY || !SERVICE_KEY) {
  throw new Error("Supabase credentials missing in environment variables");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_KEY);

console.log("🔌 Supabase clients initialized");

module.exports = { 
  supabase, 
  supabaseAdmin 
};