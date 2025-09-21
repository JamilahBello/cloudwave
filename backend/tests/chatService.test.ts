import { createChatService } from "../services/chatService";
import { format } from "date-fns";


describe("ChatService", () => {
  let service: ReturnType<typeof createChatService>;

  beforeEach(() => {
    service = createChatService();
  });

  test("should add a user", () => {
    const id = service.addUser("socket1");
    expect(id).toBeDefined();
    expect(service.listUsers()).toContain(id);
  });
});
