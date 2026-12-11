const { Plugin, PluginSettingTab, Setting, Notice, TFile, TFolder, FileSystemAdapter } = require("obsidian");
const { execFile } = require("child_process");
const path = require("path");

const TERMINALS = {
  warp: { label: "Warp", app: "Warp" },
  iterm: { label: "iTerm2", app: "iTerm" },
  terminal: { label: "macOS Terminal", app: "Terminal" },
};

const DEFAULT_SETTINGS = { terminal: "terminal" };

module.exports = class OpenInTerminalPlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new OpenInTerminalSettingTab(this.app, this));

    // Right-click in file explorer / tab headers / links
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, file) => {
        menu.addItem((item) =>
          item
            .setTitle(`Open in ${TERMINALS[this.settings.terminal].label}`)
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
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file) return false;
        if (!checking) this.openTerminalFor(file);
        return true;
      },
    });
  }

  openTerminalFor(file) {
    const adapter = this.app.vault.adapter;
    if (!(adapter instanceof FileSystemAdapter)) {
      new Notice("Open in Terminal: only works with a local vault.");
      return;
    }
    // Folder itself if a folder was clicked, otherwise the file's parent folder
    const folder = file instanceof TFolder ? file : file.parent;
    const dir = path.join(adapter.getBasePath(), folder && !folder.isRoot() ? folder.path : "");
    const term = TERMINALS[this.settings.terminal] || TERMINALS.terminal;

    // `open -a <App> <dir>` opens a new window/tab at that directory.
    // execFile (no shell) so paths with spaces/quotes are safe.
    execFile("open", ["-a", term.app, dir], (err) => {
      if (err) {
        console.error("Open in Terminal failed", err);
        new Notice(`Could not open ${term.label}: ${err.message}`);
      }
    });
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
};

class OpenInTerminalSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Terminal application")
      .setDesc("Which terminal to launch from the file context menu.")
      .addDropdown((dd) => {
        for (const [key, t] of Object.entries(TERMINALS)) dd.addOption(key, t.label);
        dd.setValue(this.plugin.settings.terminal).onChange(async (value) => {
          this.plugin.settings.terminal = value;
          await this.plugin.saveSettings();
        });
      });
  }
}
