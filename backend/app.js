const express = require("express");
const cors = require("cors");
const mainRouter = require("./routes/main.router");
const { supabase } = require("./config/supabaseClient");

function createApp() {
  const app = express();
  
  app.use(cors({ origin: "*" }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use("/api", mainRouter);

  // API endpoint to fetch commit logs
  app.get("/api/logs", async (req, res) => {
    try {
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
        data 
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  return app;
}

module.exports = createApp;