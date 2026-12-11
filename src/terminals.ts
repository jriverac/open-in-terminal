import { join } from "node:path";

export type TerminalKey = "warp" | "iterm" | "terminal";

export interface Terminal {
  label: string;
  app: string;
}

export const TERMINALS: Record<TerminalKey, Terminal> = {
  warp: { label: "Warp", app: "Warp" },
  iterm: { label: "iTerm2", app: "iTerm" },
  terminal: { label: "macOS Terminal", app: "Terminal" },
};

export interface PluginSettings {
  terminal: TerminalKey;
}

export const DEFAULT_SETTINGS: PluginSettings = { terminal: "terminal" };

export function getTerminal(key: string): Terminal {
  return TERMINALS[key as TerminalKey] ?? TERMINALS.terminal;
}

/** Absolute directory to open: the vault root when `relativeFolder` is empty. */
export function resolveDirectory(basePath: string, relativeFolder: string): string {
  return join(basePath, relativeFolder);
}

/** Arguments for `open`, which opens a new window at the directory. */
export function buildOpenArgs(terminal: Terminal, dir: string): string[] {
  return ["-a", terminal.app, dir];
}
