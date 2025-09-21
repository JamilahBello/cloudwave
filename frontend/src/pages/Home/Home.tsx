import { useEffect, useState } from "react";
import { App, Layout, Typography, List, Tag, Avatar, Space, Row, Col, Card } from "antd";
import { UserOutlined } from "@ant-design/icons";
import { Socket } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import useJoinChat from "../../customHooks.ts/useJoinChat";

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

export default function Home({ socket }: { socket: Socket }) {
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [users, setUsers] = useState<string[]>([]);
  const [chats, setChats] = useState<string[]>([]);
  const [chatTo, setChatTo] = useState<string | null>(null);

  const navigate = useNavigate();
  const { modal } = App.useApp();
  const { joinChat } = useJoinChat(socket, setChatTo);

  // Handle session startup
  useEffect(() => {
    const storedId = localStorage.getItem("connectionId");

    if (storedId) {
      socket.emit("resumeSession", { connectionId: storedId });
    } else {
      socket.emit("newSession");
    }
  }, [socket]);

  // Listen to server events
  useEffect(() => {
    socket.on("connectionId", ({ connectionId }) => {
      setConnectionId(connectionId);
      localStorage.setItem("connectionId", connectionId);
    });

    socket.on("users", (users: string[]) => {
      setUsers(users);
    });

    socket.on("chats", (chats: string[]) => {
      setChats(chats);
    });

    socket.on("chatJoined", ({ chatId }) => {
      if (chatTo) {
        modal.warning({
          title: "Already in a chat",
          content: "Leave the current chat first",
        });
        return;
      }
      navigate(`/chat/${chatId}`);
    });

    socket.on("chatEnded", ({ chatId }) => {
      setChats((prev) => prev.filter((c) => c !== chatId));
    });

    socket.on("error", ({ message }) => {
      console.error("Socket error:", message);
    });

    return () => {
      socket.off("connectionId");
      socket.off("users");
      socket.off("chats");
      socket.off("chatJoined");
      socket.off("chatEnded");
      socket.off("error");
    };
  }, [socket, chatTo, navigate, modal]);

  // Click to start a chat
  const handleUserClick = async (userId: string) => {
    if (userId === connectionId) return;
    try {
      const chatId = await joinChat(userId);
      navigate(`/chat/${chatId}`);
    } catch (err) {
      console.error("Failed to join chat:", err);
    }
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Header */}
      <Header style={{ backgroundColor: "#001529", textAlign: "center", padding: "12px" }}>
        <Title style={{ color: "white", margin: 0 }} level={3}>
          Wave Chat
        </Title>
      </Header>

      <Layout>
        {/* Sidebar */}
        <Sider width={260} style={{ background: "#fff", borderRight: "1px solid #f0f0f0", padding: "16px" }}>
          <Title level={4}>Active Users</Title>
          <List
            itemLayout="horizontal"
            dataSource={users}
            renderItem={(userId) => (
              <List.Item
                onClick={() => handleUserClick(userId)}
                style={{
                  cursor: userId !== connectionId ? "pointer" : "default",
                  backgroundColor: userId === chatTo ? "#e6f7ff" : "transparent",
                  borderRadius: "6px",
                  padding: "8px",
                  marginBottom: "4px",
                }}
              >
                <List.Item.Meta
                  avatar={<Avatar icon={<UserOutlined />} />}
                  title={
                    <span style={{ fontFamily: "monospace" }}>
                      {userId}
                      {userId === connectionId && <Tag color="blue">You</Tag>}
                    </span>
                  }
                />
              </List.Item>
            )}
          />
        </Sider>

        {/* Main Content */}
        <Content style={{ display: "flex", justifyContent: "end", background: "#f5f5f5", padding: "16px" }}>
          <div style={{ textAlign: "center" }}>
            <Title level={4}>Welcome</Title>
            <Space>
              <Text type="secondary">Your ID:</Text>
              <p style={{ fontFamily: "monospace" }}>{connectionId}</p>
            </Space>
          </div>
        </Content>
      </Layout>

      {/* Open chats footer */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 260,
          right: 0,
          background: "#fff",
          borderTop: "1px solid #f0f0f0",
          padding: "8px 16px",
          boxShadow: "0 -2px 4px rgba(0,0,0,0.05)",
        }}
      >
        <Row gutter={8} wrap={false} style={{ overflowX: "auto" }}>
          {chats.map((chatId) => (
            <Col key={chatId}>
              <Card
                size="small"
                title={`Chat: ${chatId.slice(0, 6)}...`}
                style={{ width: 200, cursor: "pointer" }}
                onClick={() => navigate(`/chat/${chatId}`)}
              >
                <p style={{ margin: 0 }}>Open Chat</p>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </Layout>
  );
}
