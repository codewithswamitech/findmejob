import { describe, expect, it } from "vitest";

import { HomePage } from "./HomePage";
import { renderWithProviders } from "../test/renderWithProviders";

describe("HomePage", () => {
  it("renders heading", () => {
    const { getByText } = renderWithProviders(<HomePage />);
    expect(getByText("Local dev status")).toBeInTheDocument();
  });
});
