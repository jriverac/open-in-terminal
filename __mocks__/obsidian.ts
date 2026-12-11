/** Minimal stand-in for the `obsidian` package (which ships only types). */
export class Plugin {
  app: any;
  manifest: any;
  private data: unknown = null;
  commands: any[] = [];
  settingTabs: any[] = [];
  constructor(app?: any, manifest?: any) {
    this.app = app;
    this.manifest = manifest;
  }
  async loadData(): Promise<unknown> {
    return this.data;
  }
  async saveData(data: unknown): Promise<void> {
    this.data = data;
  }
  addCommand(cmd: any): any {
    this.commands.push(cmd);
    return cmd;
  }
  addSettingTab(tab: any): void {
    this.settingTabs.push(tab);
  }
  registerEvent(_ref: unknown): void {}
}

export class PluginSettingTab {
  containerEl = { empty: jest.fn() } as any;
  constructor(
    public app: any,
    public plugin: any
  ) {}
}

export class Setting {
  constructor(public containerEl: any) {}
  setName() {
    return this;
  }
  setDesc() {
    return this;
  }
  addDropdown(cb: (dd: any) => void) {
    const dd: any = {
      addOption: jest.fn(),
      setValue: jest.fn(() => dd),
      onChange: jest.fn(() => dd),
    };
    cb(dd);
    return this;
  }
}

export const Notice = jest.fn();

export class TAbstractFile {
  path = "";
  parent: TFolder | null = null;
}
export class TFile extends TAbstractFile {}
export class TFolder extends TAbstractFile {
  isRoot(): boolean {
    return this.path === "/";
  }
}
export class FileSystemAdapter {
  constructor(private base = "/vault") {}
  getBasePath(): string {
    return this.base;
  }
}
