import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "./Home";
import { Socket } from "socket.io-client";

const mockSocket = {
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  } as unknown as Socket;

test("renders Wave Chat header", () => {
  render(
    <MemoryRouter>
      <Home socket={mockSocket} />
    </MemoryRouter>
  );

  expect(screen.getByText(/wave chat/i)).toBeInTheDocument();
});
