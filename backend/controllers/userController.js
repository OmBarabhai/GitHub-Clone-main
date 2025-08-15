const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { getSupabase, getSupabaseAdmin } = require('../config/supabaseClient');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

// Change expiresIn values
const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "24h" } // Changed from 1h
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_REFRESH_SECRET,
    { expiresIn: "30d" } // Changed from 7d
  );
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.from("users").select("*");
    if (error) throw error;

    const users = data.map(({ password, refresh_token, ...rest }) => rest);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Signup
const signup = async (req, res) => {
  try {
    const supabase = getSupabase();
    const {
      username,
      email,
      password,
      first_name,
      last_name,
      role = "user",
    } = req.body;

    const { data: existingUsers, error: existingError } = await supabase
      .from("users")
      .select("*")
      .or(`email.eq.${email},username.eq.${username}`);

    if (existingError) throw existingError;
    if (existingUsers.length > 0) {
      return res.status(400).json({ error: "Email or username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from("users")
      .insert([{
        username,
        email,
        password: hashedPassword,
        first_name,
        last_name,
        role,
      }])
      .select();

    if (error) throw error;

    const userWithoutPassword = data.map(
      ({ password, refresh_token, ...rest }) => rest
    );
    res.status(201).json({
      message: "User created successfully",
      data: userWithoutPassword,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Login
const login = async (req, res) => {
  try {
    const supabase = getSupabase();
    const supabaseAdmin = getSupabaseAdmin();
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email.trim())
      .single();

    if (error || !user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await supabaseAdmin
      .from("users")
      .update({ refresh_token: refreshToken })
      .eq("id", user.id);

    const { password: _, refresh_token, ...userWithoutSensitive } = user;

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: userWithoutSensitive,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Refresh Token
const refreshAccessToken = async (req, res) => {
  try {
    const supabase = getSupabase();
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({ error: "Refresh token required" });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("refresh_token", refreshToken)
      .single();

    if (error || !user) {
      return res.status(403).json({ error: "Invalid refresh token" });
    }

    jwt.verify(refreshToken, JWT_REFRESH_SECRET);

    const newAccessToken = generateAccessToken(user);
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired refresh token" });
  }
};

// Get user profile
const getUserProfile = async (req, res) => {
  try {
    const supabase = getSupabase();
    const userId = parseInt(req.params.id, 10);
    
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId);

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const { password, refresh_token, ...userWithoutSensitive } = data[0];
    res.json(userWithoutSensitive);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update profile
const updateUserProfile = async (req, res) => {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { id } = req.params;
    let updates = req.body;
    
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    const { data, error } = await supabaseAdmin
      .from("users")
      .update(updates)
      .eq("id", id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const { password: _, refresh_token, ...userWithoutSensitive } = data[0];
    res.json({
      message: "User profile updated successfully",
      data: userWithoutSensitive,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete profile
const deleteUserProfile = async (req, res) => {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { id } = req.params;

    const { data: existingUsers, error: fetchError } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("id", id);

    if (fetchError) throw fetchError;
    if (!existingUsers || existingUsers.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const { error: deleteError } = await supabaseAdmin
      .from("users")
      .delete()
      .eq("id", id);

    if (deleteError) throw deleteError;

    res.json({ message: "User profile deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllUsers,
  signup,
  login,
  refreshAccessToken,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile
};