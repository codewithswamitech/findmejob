import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

vi.stubGlobal(
  "fetch",
  vi.fn(async () =>
    Promise.resolve({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => ({ status: "ok" }),
    })
  )
);
