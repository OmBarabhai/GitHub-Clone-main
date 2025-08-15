const { getSupabase } = require("../config/supabaseClient");

const getCommitLogs = async (req, res) => {
  try {
    const supabase = getSupabase();
    const repoId = req.query.repoId;
    
    let query = supabase
      .from("commits")
      .select("*")
      .order("created_at", { ascending: false });

    if (repoId) {
      query = query.eq("repository_id", repoId);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({
      message: "Commit logs fetched successfully",
      data,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getCommitLogs };