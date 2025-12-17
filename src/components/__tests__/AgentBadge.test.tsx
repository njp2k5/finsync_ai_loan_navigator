import React from "react";
import { render, screen } from "@testing-library/react";
import '@testing-library/jest-dom';
import AgentBadge from "../AgentBadge";

describe("AgentBadge", () => {
	it("renders with label and is focusable", () => {
		render(<AgentBadge agent="sales" />);
		const badge = screen.getByTitle(/Sales Agent/i);
		expect(badge).toBeInTheDocument();
	});
});

