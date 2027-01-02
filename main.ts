import { App, Modal, Notice, Plugin, PluginSettingTab, Setting, TFolder, debounce } from 'obsidian';
import type { SettingDefinitionItem, TAbstractFile } from 'obsidian';

import { effectiveColor } from './src/cascade.ts';
import {
  DEFAULT_PALETTE,
  MODES,
  formatPalette,
  normalizeSettings,
  parsePalette,
  resolveColor,
  sanitizeColor,
} from './src/colors.ts';
import type { ColorMode, FileTreeColorsSettings } from './src/colors.ts';
import { buildCss, swatchCss } from './src/css.ts';
import { convertFileColor, looksLikeFileColor } from './src/importer.ts';
import { t } from './src/i18n.ts';
import { clearEntry, getEntry, removeEntries, renameEntries, setEntry } from './src/paths.ts';
import { moreDefinitions, renderMore } from './src/more-link.ts';

const FILE_COLOR_ID = 'obsidian-file-color';

const MODE_LABELS: Record<ColorMode, string> = {
  text: t('mode.text'),
  background: t('mode.background'),
  both: t('mode.both'),
};

/** `undefined` follows the "Color everything inside" setting. */
type ChildrenChoice = 'default' | 'yes' | 'no';

export default class FileTreeColorsPlugin extends Plugin {
  settings: FileTreeColorsSettings = normalizeSettings(null);
  /**
   * One stylesheet per window. A constructed sheet can only be adopted by the
   * document that made it, and the window that is active at load time may be
   * the separate Settings window (where the plugin gets enabled), so the main
   * window and every popout get their own.
   */
  private sheets = new Map<Document, CSSStyleSheet>();

  async onload() {
    this.settings = normalizeSettings(await this.loadData());
    this.adoptAll();
    this.registerEvent(this.app.workspace.on('window-open', (win) => this.adopt(win.doc)));
    // On phones and tablets the side bars are separate documents, and the file
    // explorer can move into one after the plugin has loaded, so look again.
    this.app.workspace.onLayoutReady(() => this.adoptAll());
    this.registerEvent(this.app.workspace.on('layout-change', () => this.adoptAll()));
    this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.adoptAll()));
    this.registerEvent(this.app.workspace.on('resize', () => this.adoptAll()));
    this.registerEvent(this.app.workspace.on('window-close', (win) => this.release(win.doc)));
    this.refresh();

    this.registerEvent(
      this.app.workspace.on('file-menu', (menu, file) => {
        if (file.path === '/') return;
        menu.addItem((item) => item.setTitle(t('menu.setColor')).setIcon('palette').onClick(() => this.pick(file)));
      }),
    );

    this.registerEvent(
      this.app.vault.on('rename', (file, oldPath) => {
        const next = renameEntries(this.settings.colors, oldPath, file.path);
        if (next.length === this.settings.colors.length && next.every((c, i) => c.path === this.settings.colors[i]?.path)) return;
        this.settings.colors = next;
        this.commit();
      }),
    );
    this.registerEvent(
      this.app.vault.on('delete', (file) => {
        const next = removeEntries(this.settings.colors, file.path);
        if (next.length === this.settings.colors.length) return;
        this.settings.colors = next;
        this.commit();
      }),
    );

    this.addCommand({
      id: 'set-color',
      name: t('command.setColor'),
      icon: 'palette',
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file) return false;
        if (!checking) this.pick(file);
        return true;
      },
    });
    this.addCommand({
      id: 'set-folder-color',
      name: t('command.setFolderColor'),
      icon: 'folder-open',
      checkCallback: (checking) => {
        const folder = this.app.workspace.getActiveFile()?.parent;
        if (!folder || folder.isRoot()) return false;
        if (!checking) this.pick(folder);
        return true;
      },
    });
    this.addCommand({
      id: 'clear-color',
      name: t('command.clearColor'),
      icon: 'eraser',
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file || !getEntry(this.settings.colors, file.path)) return false;
        if (!checking) this.clear(file.path);
        return true;
      },
    });

    this.addSettingTab(new FileTreeColorsSettingTab(this.app, this));
  }

  onunload() {
    // A change in the last 300 ms would otherwise be lost (Debouncer.run needs 1.4.4).
    if (this.unsaved) void this.saveData(this.settings);
    for (const doc of [...this.sheets.keys()]) this.release(doc);
  }

  /** Explorer containers already watched for a move to another document. */
  private watched = new WeakSet<HTMLElement>();

  private adoptAll() {
    this.adopt(this.app.workspace.containerEl.ownerDocument);
    this.app.workspace.iterateAllLeaves((leaf) => {
      const el = leaf.view.containerEl;
      this.adopt(el.ownerDocument);
      if (leaf.view.getViewType() !== 'file-explorer' || this.watched.has(el)) return;
      this.watched.add(el);
      this.register(el.onWindowMigrated(() => this.adopt(el.ownerDocument)));
    });
  }

  adopt(doc: Document) {
    if (!doc.defaultView) return;
    const known = this.sheets.get(doc);
    if (known) {
      if (!doc.adoptedStyleSheets.includes(known)) doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, known];
      return;
    }
    const sheet = new doc.defaultView.CSSStyleSheet();
    sheet.replaceSync(sheetCss(this.settings));
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    this.sheets.set(doc, sheet);
  }

  private release(doc: Document) {
    const sheet = this.sheets.get(doc);
    if (!sheet) return;
    doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((s) => s !== sheet);
    this.sheets.delete(doc);
  }

  /** Regenerates the stylesheet of every window from the settings. */
  refresh() {
    const css = sheetCss(this.settings);
    for (const sheet of this.sheets.values()) sheet.replaceSync(css);
  }

  private unsaved = false;
  private saveSoon = debounce(
    () => {
      this.unsaved = false;
      void this.saveData(this.settings);
    },
    300,
    true,
  );

  /** Applies and stores a change. */
  commit() {
    this.refresh();
    this.unsaved = true;
    this.saveSoon();
  }

  async commitNow() {
    this.refresh();
    await this.saveData(this.settings);
  }

  pick(file: TAbstractFile) {
    new ColorPickerModal(this.app, this, file).open();
  }

  setColor(path: string, color: string, children: ChildrenChoice) {
    const flag = children === 'default' ? undefined : children === 'yes';
    this.settings.colors = setEntry(this.settings.colors, path, color, flag);
    this.commit();
  }

  clear(path: string) {
    this.settings.colors = clearEntry(this.settings.colors, path);
    this.commit();
  }

  /** Reads File Color's data.json from this vault's config folder and merges it in. */
  async importFileColor(): Promise<string> {
    const adapter = this.app.vault.adapter;
    const path = `${this.app.vault.configDir}/plugins/${FILE_COLOR_ID}/data.json`;
    if (!(await adapter.exists(path))) return t('import.noData');
    let raw: unknown;
    try {
      raw = JSON.parse(await adapter.read(path));
    } catch {
      return t('import.unreadable');
    }
    if (!looksLikeFileColor(raw)) return t('import.noColors');
    const result = convertFileColor(raw, this.settings);
    this.settings = result.settings;
    await this.commitNow();
    return result.skipped
      ? t('import.doneSkipped', { colors: result.colors, palette: result.palette, skipped: result.skipped })
      : t('import.done', { colors: result.colors, palette: result.palette });
  }
}

class ColorPickerModal extends Modal {
  constructor(
    app: App,
    private plugin: FileTreeColorsPlugin,
    private file: TAbstractFile,
  ) {
    super(app);
  }

  onOpen() {
    const { contentEl, plugin, file } = this;
    const s = plugin.settings;
    this.setTitle(t('modal.title', { name: file.name }));
    plugin.adopt(contentEl.ownerDocument); // the swatches take their color from the sheet
    contentEl.addClass('ftc-picker');
    const own = getEntry(s.colors, file.path);
    const inherited = !own ? effectiveColor(file.path, s) : null;
    if (inherited) contentEl.createEl('p', { cls: 'ftc-note', text: t('modal.inherits', { path: inherited.entry.path }) });

    let children: ChildrenChoice = own?.children === undefined ? 'default' : own.children ? 'yes' : 'no';
    if (file instanceof TFolder) {
      new Setting(contentEl)
        .setName(t('modal.cascade.name'))
        .setDesc(t(s.cascade ? 'modal.cascade.descOn' : 'modal.cascade.descOff'))
        .addDropdown((d) =>
          d
            .addOptions({ default: t('modal.cascade.follow'), yes: t('modal.cascade.yes'), no: t('modal.cascade.no') })
            .setValue(children)
            .onChange((v) => (children = v as ChildrenChoice)),
        );
    }

    const apply = (color: string) => {
      plugin.setColor(file.path, color, file instanceof TFolder ? children : 'default');
      this.close();
    };

    const grid = contentEl.createDiv({ cls: 'ftc-swatches' });
    for (const entry of s.palette) {
      if (!resolveColor(entry.id, s.palette, s.applyTo)) continue;
      const b = grid.createEl('button', {
        cls: 'ftc-swatch',
        attr: { type: 'button', 'aria-label': entry.name, title: entry.name, 'data-ftc-swatch': entry.id },
      });
      if (own?.color === entry.id) b.addClass('is-current');
      b.addEventListener('click', () => apply(entry.id));
    }
    if (!s.palette.length) contentEl.createEl('p', { cls: 'ftc-note', text: t('modal.emptyPalette') });

    let custom = own && own.color.startsWith('#') ? own.color : '#3e63dd';
    if (custom.length !== 7) custom = '#3e63dd';
    new Setting(contentEl)
      .setName(t('modal.custom'))
      .addColorPicker((c) => c.setValue(custom).onChange((v) => (custom = v)))
      .addButton((b) => b.setButtonText(t('modal.use')).setCta().onClick(() => sanitizeColor(custom) && apply(custom)));

    if (own) {
      new Setting(contentEl).addButton((b) => {
        b.setButtonText(t('modal.clear')).onClick(() => {
          plugin.clear(file.path);
          this.close();
        });
        b.buttonEl.addClass('mod-warning');
      });
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

const TEXT = {
  applyTo: { name: t('setting.applyTo.name'), desc: t('setting.applyTo.desc') },
  strength: { name: t('setting.strength.name'), desc: t('setting.strength.desc') },
  cascade: { name: t('setting.cascade.name'), desc: t('setting.cascade.desc') },
  palette: { name: t('setting.palette.name'), desc: t('setting.palette.desc') },
  reset: { name: t('setting.reset.name'), desc: t('setting.reset.desc') },
  import: { name: t('setting.import.name'), desc: t('setting.import.desc') },
};

class FileTreeColorsSettingTab extends PluginSettingTab {
  constructor(
    app: App,
    private plugin: FileTreeColorsPlugin,
  ) {
    super(app, plugin);
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        type: 'group',
        heading: t('heading.appearance'),
        items: [
          { ...TEXT.applyTo, control: { type: 'dropdown', key: 'applyTo', options: MODE_LABELS, defaultValue: 'text' } },
          { ...TEXT.strength, control: { type: 'slider', key: 'backgroundStrength', min: 5, max: 100, step: 5, defaultValue: 25 } },
          { ...TEXT.cascade, control: { type: 'toggle', key: 'cascade', defaultValue: false } },
        ],
      },
      {
        type: 'group',
        heading: t('heading.palette'),
        items: [
          { ...TEXT.palette, control: { type: 'textarea', key: 'palette', rows: 9, defaultValue: '' } },
          { ...TEXT.reset, action: () => void this.resetPalette() },
        ],
      },
      {
        type: 'group',
        heading: t('heading.migration'),
        items: [{ ...TEXT.import, action: () => void this.runImport() }],
      },
      ...(moreDefinitions() as SettingDefinitionItem[]),
    ];
  }

  getControlValue(key: string): unknown {
    if (key === 'palette') return formatPalette(this.plugin.settings.palette);
    return (this.plugin.settings as unknown as Record<string, unknown>)[key];
  }

  setControlValue(key: string, value: unknown): void {
    const s = this.plugin.settings;
    if (key === 'palette') s.palette = parsePalette(String(value), s.palette);
    else Object.assign(s, { [key]: value });
    this.plugin.commit();
  }

  private async resetPalette() {
    this.plugin.settings.palette = DEFAULT_PALETTE.map((p) => ({ ...p }));
    await this.plugin.commitNow();
    this.redraw();
  }

  private async runImport() {
    new Notice(await this.plugin.importFileColor());
    this.redraw();
  }

  private redraw() {
    if (this.legacy) {
      this.draw();
      return;
    }
    // Obsidian 1.13's re-render of the declarative definitions, looked up because older versions lack it.
    (this as unknown as { update?: () => void }).update?.();
  }

  private legacy = false;

  /** The pre-1.13 rendering. Obsidian skips it once `getSettingDefinitions()` returns anything. */
  display(): void {
    this.legacy = true;
    this.draw();
    renderMore(this.containerEl, (el) => new Setting(el));
  }

  private draw() {
    const { containerEl } = this;
    const s = this.plugin.settings;
    containerEl.empty();
    new Setting(containerEl).setName(t('heading.appearance')).setHeading();
    new Setting(containerEl)
      .setName(TEXT.applyTo.name)
      .setDesc(TEXT.applyTo.desc)
      .addDropdown((d) =>
        d
          .addOptions(MODE_LABELS)
          .setValue(s.applyTo)
          .onChange((v) => this.setControlValue('applyTo', MODES.includes(v as ColorMode) ? v : 'text')),
      );
    new Setting(containerEl)
      .setName(TEXT.strength.name)
      .setDesc(TEXT.strength.desc)
      .addSlider((sl) => sl.setLimits(5, 100, 5).setValue(s.backgroundStrength).onChange((v) => this.setControlValue('backgroundStrength', v)));
    new Setting(containerEl)
      .setName(TEXT.cascade.name)
      .setDesc(TEXT.cascade.desc)
      .addToggle((tg) => tg.setValue(s.cascade).onChange((v) => this.setControlValue('cascade', v)));
    new Setting(containerEl).setName(t('heading.palette')).setHeading();
    new Setting(containerEl)
      .setName(TEXT.palette.name)
      .setDesc(TEXT.palette.desc)
      .addTextArea((ta) => {
        ta.setValue(formatPalette(s.palette)).onChange((v) => this.setControlValue('palette', v));
        ta.inputEl.rows = 9;
      });
    new Setting(containerEl)
      .setName(TEXT.reset.name)
      .setDesc(TEXT.reset.desc)
      .addButton((b) => b.setButtonText(t('button.reset')).onClick(() => void this.resetPalette()));
    new Setting(containerEl).setName(t('heading.migration')).setHeading();
    new Setting(containerEl)
      .setName(TEXT.import.name)
      .setDesc(TEXT.import.desc)
      .addButton((b) => b.setButtonText(t('button.import')).onClick(() => void this.runImport()));
  }
}

/** The plugin's one stylesheet: the explorer's colors and the picker's swatches. */
function sheetCss(settings: FileTreeColorsSettings): string {
  return [buildCss(settings), swatchCss(settings)].filter((css) => css !== '').join('\n');
}
