const createApp = require("./app");
const http = require("http");
const { Server } = require("socket.io");

function startServer() {
  const app = createApp();
  const server = http.createServer(app);
  const PORT = process.env.PORT || 5000;
  
  // Only initialize Socket.IO in non-test environments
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

  server.listen(PORT, () => {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`🚀 Server running on port ${PORT}`);
    }
  });
  
  return server;
}

module.exports = startServer;