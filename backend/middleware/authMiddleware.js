const { getSupabase } = require("../config/supabaseClient");

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: "Authentication required" });

    // Verify token structure
    if (token.split('.').length !== 3) {
      return res.status(401).json({ error: "Invalid token format" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const supabase = getSupabase();
    
    // Verify user exists
    const { data: user, error: dbError } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', decoded.id)
      .single();

    if (dbError || !user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
    next();
  } catch (err) {
    console.error('Auth Error:', err.message);
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

// Authorization middleware
const authorizeOwnerOrAdmin = (getOwnerId) => {
  return async (req, res, next) => {
    try {
      const ownerId = await getOwnerId(req);
      
      if (req.user.role === 'admin' || req.user.id === ownerId) {
        next();
      } else {
        res.status(403).json({ error: 'Forbidden' });
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
};

module.exports = {
  authenticate,
  authorizeOwnerOrAdmin
};