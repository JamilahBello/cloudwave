import { useCallback } from "react";
import { Socket } from "socket.io-client";

export default function useJoinChat(
  socket: Socket,
  setChatTo: (chatId: string | null) => void
) {
  const joinChat = useCallback(
    (userId: string): Promise<string> => {
      return new Promise((resolve, reject) => {
        socket.emit("joinChat", { connectionId: userId });

        socket.once("chatJoined", ({ chatId }) => {
          setChatTo(chatId);
          resolve(chatId);
        });

        socket.once("error", ({ message }) => {
          reject(new Error(message));
        });
      });
    },
    [socket, setChatTo]
  );

  return { joinChat };
}
