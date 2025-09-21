// Chat.tsx
import { useParams, useNavigate } from "react-router-dom";
import { Socket } from "socket.io-client";
import { useEffect, useState, useRef } from "react";
import { Layout, Input, Button, List, Typography } from "antd";

const { Content } = Layout;
const { Text } = Typography;

interface ChatMessage {
  from: string;
  message: string;
  chatId: string;
  timestamp: string;
}

export default function Chat({ socket }: { socket: Socket }) {
  const { chatId } = useParams<{ chatId: string }>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const connectionId = localStorage.getItem("connectionId");

  // Load history + subscribe to messages
  useEffect(() => {
    if (!chatId) return;

    socket.emit("getHistory", { chatId });

    socket.on("chatHistory", ({ chatId: id, history }) => {
      if (id === chatId) {
        setMessages(history);
      }
    });

    socket.on("message", (msg: ChatMessage) => {
      if (msg.chatId === chatId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    socket.on("chatEnded", ({ chatId: ended }) => {
      if (ended === chatId) {
        navigate("/");
      }
    });

    return () => {
      socket.off("chatHistory");
      socket.off("message");
      socket.off("chatEnded");
    };
  }, [socket, chatId, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (input.trim() && chatId) {
      socket.emit("sendMessage", { chatId, message: input });
      setInput("");
    }
  };

  const endChat = () => {
    if (chatId) {
      socket.emit("endChat", { chatId });
      navigate("/");
    }
  };

  return (
    <Layout style={{ height: "100vh" }}>
      <Content style={{ padding: "16px", overflowY: "auto" }}>
        <List
          dataSource={messages}
          renderItem={(msg) => (
            <List.Item
              style={{
                justifyContent: msg.from === connectionId ? "flex-end" : "flex-start",
              }}
            >
              <div
                style={{
                  backgroundColor: msg.from === connectionId ? "#1890ff" : "#f0f0f0",
                  color: msg.from === connectionId ? "white" : "black",
                  padding: "8px 12px",
                  borderRadius: "16px",
                  maxWidth: "60%",
                }}
              >
                <Text>{msg.message}</Text>
              </div>
            </List.Item>
          )}
        />
        <div ref={messagesEndRef} />
      </Content>

      {/* Input + controls */}
      <div
        style={{
          padding: "12px",
          borderTop: "1px solid #ddd",
          display: "flex",
          gap: "8px",
        }}
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onPressEnter={sendMessage}
          placeholder="Type a message..."
        />
        <Button type="primary" onClick={sendMessage}>
          Send
        </Button>
        <Button danger onClick={endChat}>
          End Chat
        </Button>
      </div>
    </Layout>
  );
}
