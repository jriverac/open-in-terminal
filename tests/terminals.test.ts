import { buildOpenArgs, getTerminal, resolveDirectory, TERMINALS } from "../src/terminals";

describe("terminals", () => {
  it("returns the requested terminal", () => {
    expect(getTerminal("warp")).toBe(TERMINALS.warp);
  });

  it("falls back to macOS Terminal for unknown keys", () => {
    expect(getTerminal("nope")).toBe(TERMINALS.terminal);
  });

  it("resolves the vault root for an empty relative folder", () => {
    expect(resolveDirectory("/vault", "")).toBe("/vault");
  });

  it("joins nested folders", () => {
    expect(resolveDirectory("/vault", "a/b c")).toBe("/vault/a/b c");
  });

  it("builds `open` args without shell quoting", () => {
    expect(buildOpenArgs(TERMINALS.iterm, "/v/it's")).toEqual(["-a", "iTerm", "/v/it's"]);
  });
});
