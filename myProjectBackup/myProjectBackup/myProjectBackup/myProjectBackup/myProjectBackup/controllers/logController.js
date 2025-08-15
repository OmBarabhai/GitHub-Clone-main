const { supabase } = require("../config/supabaseClient");

// ✅ Get commit logs
const getCommitLogs = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("commits")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json({
      message: "Commit logs fetched successfully",
      data,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getCommitLogs,
};