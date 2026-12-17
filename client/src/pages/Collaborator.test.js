import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import { AuthProvider } from "../auth/AuthContext";
import Collaborator from "./Collaborator";

jest.mock("axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

test("loads collaborators and lets the user add one", async () => {
  const firstCollaborator = {
    _id: "person-1",
    name: "Ava Patel",
    email: "ava@example.com",
    skills: ["React", "Design"],
  };
  const newCollaborator = {
    _id: "person-2",
    name: "Sam Lee",
    email: "sam@example.com",
    skills: ["Node.js"],
  };
  axios.get.mockResolvedValue({ data: [firstCollaborator] });
  axios.post.mockResolvedValue({ data: newCollaborator });

  render(
    <AuthProvider>
      <MemoryRouter>
        <Collaborator />
      </MemoryRouter>
    </AuthProvider>
  );

  expect(await screen.findByText("Ava Patel")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Add collaborator" }));

  fireEvent.change(screen.getByLabelText(/Name/), { target: { value: "Sam Lee" } });
  fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "sam@example.com" } });
  fireEvent.change(screen.getByLabelText(/Skills/), { target: { value: "Node.js" } });
  fireEvent.submit(screen.getByLabelText(/Name/).closest("form"));

  await waitFor(() => expect(axios.post).toHaveBeenCalledTimes(1));
  expect(await screen.findByText("Sam Lee")).toBeInTheDocument();
  expect(screen.getByText("Collaborator added to your workspace.")).toBeInTheDocument();
});
