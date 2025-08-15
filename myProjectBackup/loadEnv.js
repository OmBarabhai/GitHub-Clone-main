const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

// Verify environment variables are loaded
console.log('Supabase URL:', process.env.SUPABASE_URL ? '*** loaded ***' : 'missing');
console.log('JWT Secret:', process.env.JWT_SECRET ? '*** loaded ***' : 'missing');