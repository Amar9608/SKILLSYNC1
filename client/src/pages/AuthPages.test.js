import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";

jest.mock("axios", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

jest.mock("../auth/AuthContext", () => ({
  useAuth: () => ({ setUser: jest.fn() }),
}));

test("login password visibility can be toggled accessibly", () => {
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  expect(screen.getAllByRole("heading")).toHaveLength(1);
  const password = screen.getByLabelText("Password");
  expect(password).toHaveAttribute("type", "password");

  fireEvent.click(screen.getByRole("button", { name: "Show password" }));

  expect(password).toHaveAttribute("type", "text");
  expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("registration password fields have independent visibility controls", () => {
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );

  const password = screen.getByLabelText("Password");
  const confirmation = screen.getByLabelText("Confirm password");

  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  expect(confirmation).toHaveAttribute("type", "password");

  fireEvent.click(screen.getByRole("button", { name: "Show confirmation password" }));
  expect(confirmation).toHaveAttribute("type", "text");
});
