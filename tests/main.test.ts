import { execFile } from "node:child_process";
import { FileSystemAdapter, Notice, TFile, TFolder } from "obsidian";
import OpenInTerminalPlugin from "../src/main";

jest.mock("node:child_process", () => ({ execFile: jest.fn() }));

function makePlugin(adapter: unknown = new (FileSystemAdapter as any)("/vault")) {
  const app = {
    vault: { adapter },
    workspace: { on: jest.fn(), getActiveFile: jest.fn() },
  };
  return { app, plugin: new OpenInTerminalPlugin(app as any, {} as any) };
}

function folder(path: string, root = false): TFolder {
  const f = new TFolder();
  f.path = path;
  f.isRoot = () => root;
  return f;
}

beforeEach(() => jest.clearAllMocks());

describe("OpenInTerminalPlugin", () => {
  it("loads defaults and registers the command", async () => {
    const { plugin } = makePlugin();
    await plugin.onload();
    expect(plugin.settings.terminal).toBe("terminal");
    expect((plugin as any).commands).toHaveLength(1);
  });

  it("merges saved settings", async () => {
    const { plugin } = makePlugin();
    await plugin.saveData({ terminal: "warp" });
    await plugin.loadSettings();
    expect(plugin.settings.terminal).toBe("warp");
  });

  it("opens the parent folder of a file", () => {
    const { plugin } = makePlugin();
    const file = new TFile();
    file.parent = folder("notes/sub");
    plugin.openTerminalFor(file);
    expect(execFile).toHaveBeenCalledWith(
      "open",
      ["-a", "Terminal", "/vault/notes/sub"],
      expect.any(Function)
    );
  });

  it("opens the vault root for root-level files", () => {
    const { plugin } = makePlugin();
    const file = new TFile();
    file.parent = folder("/", true);
    plugin.openTerminalFor(file);
    expect(execFile).toHaveBeenCalledWith("open", ["-a", "Terminal", "/vault"], expect.any(Function));
  });

  it("warns when the vault is not local", () => {
    const { plugin } = makePlugin({});
    plugin.openTerminalFor(new TFile());
    expect(Notice).toHaveBeenCalledWith(expect.stringContaining("local vault"));
    expect(execFile).not.toHaveBeenCalled();
  });

  it("command check is false without an active file", async () => {
    const { app, plugin } = makePlugin();
    app.workspace.getActiveFile.mockReturnValue(null);
    await plugin.onload();
    const cmd = (plugin as any).commands[0];
    expect(cmd.checkCallback(true)).toBe(false);
  });
});
