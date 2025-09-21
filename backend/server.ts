import express from "express";
import cors from "cors";
import http from "http";
import { Server as IOServer } from "socket.io";
import { createChatService } from "./services/chatService";
import CONFIG from "./config";

const app = express();
const router = express.Router();
const httpServer = http.createServer(http);
const io = new IOServer(httpServer);

const chatService = createChatService();

app.use(router);
app.use(cors({ origin: '*' }));

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // Resume session
  socket.on("resumeSession", ({ connectionId }) => {
    console.log("Resuming session:", connectionId);
    chatService.reconnectUser(connectionId, socket.id);

    socket.emit("connectionId", { connectionId });
    io.emit("users", chatService.listUsers());
    socket.emit("chats", chatService.listChatsForConnectionId(connectionId));
  });

  // New session
  socket.on("newSession", () => {
    const connectionId = chatService.addUser(socket.id);

    console.log("New session:", connectionId);
    socket.emit("connectionId", { connectionId });
    io.emit("users", chatService.listUsers());
  });

  // Join chat
  socket.on("joinChat", ({ connectionId: to }) => {
    const from = chatService.getConnectionId(socket.id);
    if (!from) return;

    const chatId = chatService.createChat(from, to);
    if (!chatId) return;
    
    socket.join(chatId);

    const targetSocketId = chatService.getSocketId(to);
    if (targetSocketId) {
      io.sockets.sockets.get(targetSocketId)?.join(chatId);
      io.to([socket.id, targetSocketId]).emit("chatJoined", { chatId });
    }

    // Update chats only for these two users
    io.to(socket.id).emit("chats", chatService.listChatsForConnectionId(from));
    io.to(targetSocketId).emit("chats", chatService.listChatsForConnectionId(to));
  });

  // Get history
  socket.on("getHistory", ({ chatId }) => {
    const from = chatService.getConnectionId(socket.id);
    if (!from) return;
    const history = chatService.getMessages(chatId);
    socket.emit("chatHistory", { chatId, history });
  });

  // Send message
  socket.on("sendMessage", ({ chatId, message }) => {
    const from = chatService.getConnectionId(socket.id);
    if (!from) return;
    const msg = chatService.sendMessage(chatId, from, message);
    io.to(chatId).emit("message", msg);
  });

  // End chat
  socket.on("endChat", ({ chatId }) => {
    chatService.endChat(chatId);
    io.to(chatId).emit("chatEnded", { chatId });
    io.socketsLeave(chatId);
  });

  // Disconnect
  socket.on("disconnect", () => {
    const connectionId = chatService.getConnectionId(socket.id);
    if (!connectionId) return;
    chatService.removeUser(connectionId);
    io.emit("users", chatService.listUsers());
  });
});

httpServer.listen(CONFIG.PORT, () =>
  console.log(`Server listening on :${CONFIG.PORT}`)
);

export { httpServer, io, chatService };
