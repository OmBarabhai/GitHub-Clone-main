const { createClient } = require('@supabase/supabase-js');

let supabaseInstance;
let supabaseAdminInstance;

function initializeSupabase() {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
    
    if (!supabaseUrl || !supabaseKey || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }
    
    supabaseInstance = createClient(supabaseUrl, supabaseKey);
    supabaseAdminInstance = createClient(supabaseUrl, supabaseServiceKey);
    console.log('✅ Supabase clients initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize Supabase:', error.message);
    return false;
  }
}

function getSupabase() {
  if (!supabaseInstance) {
    throw new Error('Supabase client not initialized');
  }
  return supabaseInstance;
}

function getSupabaseAdmin() {
  if (!supabaseAdminInstance) {
    throw new Error('Supabase admin client not initialized');
  }
  return supabaseAdminInstance;
}

module.exports = {
  initializeSupabase,
  getSupabase,
  getSupabaseAdmin
};