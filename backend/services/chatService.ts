import { randomUUID } from "crypto";

export function createChatService() {
  const users = new Map<string, string>();   // connectionId -> socketId
  const sockets = new Map<string, string>(); // socketId -> connectionId
  const chats = new Map<string, { from: string; to: string }>();
  const messages = new Map<string, { from: string; message: string; timestamp: string }[]>();

  /** Add a user */
  function addUser(socketId: string): string {
    const connectionId = randomUUID();
    users.set(connectionId, socketId);
    sockets.set(socketId, connectionId);
    return connectionId;
  }

  /** Remove a user */
  function removeUser(connectionId: string): void {
    const socketId = users.get(connectionId);
    if (socketId) {
      users.delete(connectionId);
      sockets.delete(socketId);
    }

    // Remove all chats/messages involving this user
    for (const [chatId, chat] of chats.entries()) {
      if (chat.from === connectionId || chat.to === connectionId) {
        chats.delete(chatId);
        messages.delete(chatId);
      }
    }
  }

  /** Create a chat */
  function createChat(from: string, to: string): string | null {
    if (!users.has(from) || !users.has(to)) return null;
    const chatId = [from, to].sort().join("_");
    chats.set(chatId, { from, to });
    return chatId;
  }

  /** End a chat */
  function endChat(chatId: string): void {
    chats.delete(chatId);
    messages.delete(chatId);
  }

  /** Send a message */
  function sendMessage(chatId: string, from: string, message: string): { from: string; message: string; timestamp: string, chatId: string } {
    if (!chats.has(chatId)) throw new Error("Chat not found");
    if (!messages.has(chatId)) messages.set(chatId, []);
    const msg = { from, message, timestamp: new Date().toISOString(), chatId };
    messages.get(chatId)!.push(msg);
    return msg;
  }

  /** Lookup helpers */
  function getSocketId(connectionId: string): string | undefined {
    return users.get(connectionId);
  }

  function getConnectionId(socketId: string): string | undefined {
    return sockets.get(socketId);
  }

  function listUsers(): string[] {
    return Array.from(users.keys());
  }

  function listChatsForConnectionId(connectionId: string): string[] {
    return Array.from(chats.entries())
      .filter(([_, c]) => c.from === connectionId || c.to === connectionId)
      .map(([chatId]) => chatId);
  }

  function getMessages(chatId: string): { from: string; message: string; timestamp: string }[] {
    return messages.get(chatId) || [];
  }

  /** Reconnect user */
  function reconnectUser(connectionId: string, newSocketId: string) {
    const oldSocketId = users.get(connectionId);
    if (oldSocketId) sockets.delete(oldSocketId);
    users.set(connectionId, newSocketId);
    sockets.set(newSocketId, connectionId);
  }

  return {
    addUser,
    removeUser,
    createChat,
    endChat,
    sendMessage,
    getSocketId,
    getConnectionId,
    listUsers,
    listChatsForConnectionId,
    getMessages,
    reconnectUser,
  };
}
