import { render, screen } from "@testing-library/react";
import HomePage from "../../app/page";

test("renders the Skill Bouncer hero state", () => {
  render(<HomePage />);

  expect(screen.getByRole("heading", { name: "Skill Bouncer" })).toBeInTheDocument();
  expect(screen.getByText(/checkpoint first/i)).toBeInTheDocument();
});
