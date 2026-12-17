import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import ProjectCard from "./ProjectCard";

const project = {
  _id: "project-1",
  title: "Portfolio refresh",
  description: "Update the portfolio with recent work.",
  skill: "React, CSS",
  createdAt: "2026-01-02T00:00:00.000Z",
};

test("shows legacy skill data and a usable default project status", () => {
  render(
    <ProjectCard
      project={project}
      onEdit={jest.fn()}
      onDelete={jest.fn()}
      onStatusChange={jest.fn()}
    />
  );

  expect(screen.getByText("React")).toBeInTheDocument();
  expect(screen.getByText("CSS")).toBeInTheDocument();
  expect(screen.getByLabelText("Change status for Portfolio refresh")).toHaveValue("In progress");
});

test("reports status changes for the selected project", () => {
  const onStatusChange = jest.fn();
  render(
    <ProjectCard
      project={project}
      onEdit={jest.fn()}
      onDelete={jest.fn()}
      onStatusChange={onStatusChange}
    />
  );

  fireEvent.change(screen.getByLabelText("Change status for Portfolio refresh"), {
    target: { value: "Completed" },
  });

  expect(onStatusChange).toHaveBeenCalledWith(project, "Completed");
});
