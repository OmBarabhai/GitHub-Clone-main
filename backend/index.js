// Load environment variables FIRST
require("dotenv").config({ path: require('path').resolve(__dirname, ".env") });

// Debug: Verify environment variables
console.log('Supabase URL:', process.env.SUPABASE_URL ? '*** loaded ***' : 'missing');
console.log('JWT Secret:', process.env.JWT_SECRET ? '*** loaded ***' : 'missing');

// Initialize Supabase
const { initializeSupabase, getSupabase } = require("./config/supabaseClient");
if (!initializeSupabase()) {
  process.exit(1);
}

const supabase = getSupabase();

// Now import other modules
const createApp = require('./app'); // Only declare this once
const path = require("path");
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");
const fs = require("fs").promises;

// Import controllers
const { initRepo } = require("./controllers/init");
const { addRepo } = require("./controllers/add");
const { commitRepo } = require("./controllers/commit");
const { pushRepo } = require("./controllers/push");
const { pullRepo } = require("./controllers/pull");
const { revertRepo } = require("./controllers/revert");

// Create Express app
const app = createApp(); // Call the function to create app instance
const server = http.createServer(app);

// Only load CLI in non-test environment
if (process.env.NODE_ENV !== 'test') {
  require("./cli");
}

// Socket.IO setup (only in non-test environment)
if (process.env.NODE_ENV !== 'test') {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    socket.on("message", (msg) => {
      console.log("📩 Received message:", msg);
      io.emit("message", msg);
    });

    socket.on("joinRoom", (userID) => {
      console.log(`User joining room: ${userID}`);
      socket.join(userID);
    });

    socket.on("disconnect", () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });
}

// Start server function
function startServer() {
  const basePort = parseInt(process.env.PORT || 5000, 10);
  let portAttempt = basePort;
  
  const tryStart = () => {
    server.listen(portAttempt, () => {
      console.log(`🚀 Server running on port ${portAttempt}`);
    }).on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.log(`⚠️ Port ${portAttempt} is in use, trying ${portAttempt + 1}...`);
        portAttempt++;
        setTimeout(tryStart, 500);
      } else {
        console.error('❌ Server error:', err);
        process.exit(1);
      }
    });
  };
  
  tryStart();
}

// CLI commands
yargs(hideBin(process.argv))
  .command("start", "Start the server", {}, startServer)
  .command("init", "Initialize a new repository", {}, initRepo)
  .command(
    "add <file>",
    "Add a file to the repository",
    (yargs) => {
      yargs.positional("file", {
        describe: "File to add to staging",
        type: "string",
      });
    },
    (argv) => addRepo(argv)
  )
  .command(
    "commit <message>",
    "Commit staged changes",
    (yargs) => {
      yargs.positional("message", {
        describe: "Commit message",
        type: "string",
      });
    },
    (argv) => commitRepo(argv)
  )
  .command("push", "Push changes to remote repository", {}, pushRepo)
  .command("pull", "Pull latest changes from remote repository", {}, pullRepo)
  .command(
    "revert <commitId>",
    "Revert to a specific commit",
    (yargs) => {
      yargs.positional("commitId", {
        describe: "ID of commit to revert",
        type: "string",
      });
    },
    (argv) => revertRepo(argv)
  )
  .command("log", "Show commit history", {}, async () => {
    try {
      const repoPath = path.resolve(process.cwd(), ".apnaGit");
      const configPath = path.join(repoPath, "config.json");
      
      // Check if repo exists
      try {
        await fs.access(configPath);
      } catch {
        console.error("❌ No repository found. Run 'init' first.");
        return;
      }
      
      const config = JSON.parse(await fs.readFile(configPath, "utf-8"));
      
      if (!config.repositoryId) {
        console.error("❌ Repository ID missing in config.json");
        return;
      }

      const { data, error } = await supabase
        .from("commits")
        .select("*")
        .eq("repository_id", config.repositoryId)
        .order("created_at", { ascending: false });
        
      if (error) throw error;

      console.log("📜 Commit Logs for Current Repository:");
      console.table(data);
    } catch (err) {
      console.error("Error fetching commit logs:", err.message);
    }
  })
  .demandCommand(1, "You need at least one command")
  .help()
  .parse();