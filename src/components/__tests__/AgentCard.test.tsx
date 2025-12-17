import React from "react";
import { render, screen } from "@testing-library/react";
import '@testing-library/jest-dom';
import AgentCard from "../AgentCard";

describe("AgentCard", () => {
  it("renders processing state and progress", () => {
    render(<AgentCard agent="sales" status="processing" progress={42} lastActive="1m" />);
    expect(screen.getByText(/sales/i)).toBeInTheDocument();
    expect(screen.getByText(/42%/)).toBeInTheDocument();
  });

  it("renders done state", () => {
    render(<AgentCard agent="sales" status="done" progress={100} lastActive="just now" />);
    expect(screen.getByText(/completed/i)).toBeInTheDocument();
    expect(screen.getByText(/100%/)).toBeInTheDocument();
  });
});