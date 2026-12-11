import { App, PluginSettingTab, Setting } from "obsidian";
import type OpenInTerminalPlugin from "./main";
import { TERMINALS, type TerminalKey } from "./terminals";

export class OpenInTerminalSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private readonly plugin: OpenInTerminalPlugin
  ) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Terminal application (Warp, iTerm, Hyper, etc.)")
      .setDesc("Which terminal to launch from the file context menu.")
      .addDropdown((dd) => {
        for (const [key, t] of Object.entries(TERMINALS)) dd.addOption(key, t.label);
        dd.setValue(this.plugin.settings.terminal).onChange(async (value) => {
          this.plugin.settings.terminal = value as TerminalKey;
          await this.plugin.saveSettings();
        });
      });
  }
}
