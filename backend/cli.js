if (process.env.NODE_ENV !== 'test') {
  const path = require("path");
  require("dotenv").config({ path: path.resolve(__dirname, ".env") });
  const { supabase } = require("./config/supabaseClient");
  const yargs = require("yargs");
  const { hideBin } = require("yargs/helpers");
  const fs = require("fs").promises;

  const { initRepo } = require("./controllers/init");
  const { addRepo } = require("./controllers/add");
  const { commitRepo } = require("./controllers/commit");
  const { pushRepo } = require("./controllers/push");
  const { pullRepo } = require("./controllers/pull");
  const { revertRepo } = require("./controllers/revert");
  const startServer = require("./server");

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
}