import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const chatRoom = "KMC Hackers";

app.get("/", (req, res) => {
  res.send("<h1>Hello From Backend Express Server</h1>");
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // ✅ user join
  socket.on("userName", (userName) => {
    console.log(userName, "joined");

    socket.join(chatRoom);

    // notify others
    socket.to(chatRoom).emit("userJoined", userName);
  });

  // ✅ typing event
  socket.on("typing", (typingUser) => {
    socket.to(chatRoom).emit("typing", typingUser);
  });

  // ✅ chat event
  socket.on("chat", (msg) => {
    socket.to(chatRoom).emit("chat", msg);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});