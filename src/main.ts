import { execFile } from "node:child_process";
import { FileSystemAdapter, Notice, Plugin, TFolder, type TAbstractFile } from "obsidian";
import { OpenInTerminalSettingTab } from "./settings";
import {
  buildOpenArgs,
  DEFAULT_SETTINGS,
  getTerminal,
  resolveDirectory,
  type PluginSettings,
} from "./terminals";

export default class OpenInTerminalPlugin extends Plugin {
  settings: PluginSettings = { ...DEFAULT_SETTINGS };

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addSettingTab(new OpenInTerminalSettingTab(this.app, this));

    // Right-click in file explorer / tab headers / links
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        menu.addItem((item) =>
          item
            .setTitle(`Open in ${getTerminal(this.settings.terminal).label}`)
            .setIcon("terminal")
            .setSection("system")
            .onClick(() => this.openTerminalFor(file))
        );
      })
    );

    // Command palette: open the active file's folder
    this.addCommand({
      id: "open-active-file-folder-in-terminal",
      name: "Open active file's folder in terminal",
      checkCallback: (checking: boolean) => {
        const file = this.app.workspace.getActiveFile();
        if (!file) return false;
        if (!checking) this.openTerminalFor(file);
        return true;
      },
    });
  }

  openTerminalFor(file: TAbstractFile): void {
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) {
      new Notice("Open in Terminal: only works with a local vault.");
      return;
    }
    // Folder itself if a folder was clicked, otherwise the file's parent folder
    const folder = file instanceof TFolder ? file : file.parent;
    const relative = folder && !folder.isRoot() ? folder.path : "";
    const dir = resolveDirectory(adapter.getBasePath(), relative);
    const term = getTerminal(this.settings.terminal);

    // execFile (no shell) so paths with spaces/quotes are safe.
    execFile("open", buildOpenArgs(term, dir), (err) => {
      if (err) {
        console.error("Open in Terminal failed", err);
        new Notice(`Could not open ${term.label}: ${err.message}`);
      }
    });
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}

