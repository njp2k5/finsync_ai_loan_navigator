import React from "react";
import { render, screen } from "@testing-library/react";
import '@testing-library/jest-dom';
import AgentActivityPanel from "../AgentActivityPanel";

describe("AgentActivityPanel", () => {
  it("renders a list of agents", () => {
    const agents = [
      { key: 'sales', status: 'processing', progress: 10 },
      { key: 'underwriting', status: 'processing', progress: 20 },
    ];
    render(<AgentActivityPanel agents={agents as any} />);
    expect(screen.getByText(/Agents Working/i)).toBeInTheDocument();
    expect(screen.getByText(/SALES/)).toBeInTheDocument();
  });
});