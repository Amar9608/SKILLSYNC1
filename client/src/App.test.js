import { render, screen } from "@testing-library/react";
import axios from "axios";
jest.mock("axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));
import App from "./App";

test("renders the SkillSync sign-in page", async () => {
  axios.get.mockResolvedValue({ data: { user: null } });
  render(<App />);
  expect(
    await screen.findByRole("heading", { name: /sign in to your account/i })
  ).toBeInTheDocument();
});
