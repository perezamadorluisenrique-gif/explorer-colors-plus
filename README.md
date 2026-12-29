# Explorer Colors Plus

Give the folders that matter a colour, and stop reading the whole list to find them.

[![Install free](https://raw.githubusercontent.com/perezamadorluisenrique-gif/explorer-colors-plus/main/docs/install-free.svg)](https://obsidian.md/plugins?id=explorer-colors-plus)

![A grey list of folders; a right-click on Projects, Set color, a colour is picked, and four folders end up in blue, green, red and orange](https://raw.githubusercontent.com/perezamadorluisenrique-gif/explorer-colors-plus/main/docs/cover.gif)

**Start here:** right-click a folder or a file (long-press on a phone), choose **Set color** and click a colour.

## Why this one

- **You choose, one by one.** Only what you colour changes, the name, the background or both. Want everything inside a folder to match? It is one switch.
- **Colours follow your files** when you rename or move them.
- **Coming from File Color?** It has had no update since 2023. One button brings all your colours over.
- **Your notes are never touched.** Colours live in the plugin’s own settings, there are no network requests, and **Clear color** puts things back.

Free and open source, on desktop and mobile.

By the same author: [35 more free plugins](https://perezamadorluisenrique-gif.github.io/catalog/) and [a small shop](https://plugins.bolsterfy.com/obsidian-plugins?ref=readme-top-explorer-colors-plus).

## In detail

Right-click any file or folder in the file explorer and choose **Set color**. Pick a color from your palette or any custom color, and the item is tinted in the explorer: its text, its background, or both, plus the folder arrow. Colors follow files when you rename or move them, and disappear when you delete them.

- **Palette** of named colors that you edit as plain text, plus a custom color picker for one-offs.
- **Text, background or both**, globally, and per palette entry. Backgrounds are a translucent tint, so they look right in light and dark themes.
- **Color everything inside a folder**, globally or per folder, with the nearest colored folder winning and any item's own color always winning.
- **Commands** to set or clear the color of the active file, or of its folder, from the command palette or a hotkey.
- **Light on the app:** colors are written as a single stylesheet that the plugin adds on load and removes on unload. Nothing is set on individual rows and nothing is touched in your notes.
- **Works on mobile** (long-press a file, then Set color).

## Usage

1. In the file explorer, right-click (or long-press) a file or folder and choose **Set color**.
2. Click a swatch, or choose a custom color and press **Use**. For a folder you can also decide whether its color reaches the files and folders inside it.
3. To remove a color, open **Set color** again and press **Clear color**, or run the command **Clear color of the active file**.

Commands:

| Command | What it does |
| --- | --- |
| Set color of the active file | Opens the picker for the file in the active tab |
| Set color of the active file's folder | Opens the picker for the folder that holds it |
| Clear color of the active file | Removes the file's own color |

## Import from File Color

If you used File Color, open **Settings -> Explorer Colors Plus -> Migration** and press **Import from File Color**. The plugin reads File Color's saved data from your vault's `plugins/obsidian-file-color/data.json` (inside your configuration folder) and adds its palette and the color of every file and folder. Colors with the same name and value are reused, and File Color's "color the background" and "cascade" switches become the matching settings here. Running it again changes nothing. Entries that point at a color File Color no longer has are skipped, and the notice tells you how many.

File Color does not need to be enabled for this, only installed once. Turn it off when you are done so the two plugins do not both color the explorer.

## Settings

| Setting | What it does |
| --- | --- |
| Apply color to | Text, background, or both. |
| Background strength | How strong the background tint is (5 to 100 percent). |
| Color everything inside folders | Colored folders also color what is inside them, unless it has a color of its own. Each folder can override this in the picker. |
| Palette | One color per line as `Name: #hex`. Add `| text`, `| background` or `| both` to override where that color applies. Renaming a color keeps the items that use it. |
| Reset the palette | Restores the default colors. |
| Import from File Color | See above. |

## Privacy

Explorer Colors Plus makes no network requests and collects nothing. Your colors are stored in the plugin's `data.json` inside your vault, as file paths and color names.

## More plugins by Siulved54

Free, like this one:

- **[Folder Counts](https://obsidian.md/plugins?id=folder-counts)**: See how many notes or files each folder holds, right in the file explorer, with a vault total and folder exclusions.
- **[Note Mover Rules](https://obsidian.md/plugins?id=note-mover-rules)**: Move notes into folders by ordered rules on tags, properties, titles and paths, with a preview before any bulk move.
- **[Tab History](https://obsidian.md/plugins?id=tab-history)**: Keeps each tab's back and forward history across restarts, and adds commands to move, maximize and close tabs.

[All 36 free plugins, with demos](https://perezamadorluisenrique-gif.github.io/catalog/)

### The shop

[![Visit the shop](https://raw.githubusercontent.com/perezamadorluisenrique-gif/explorer-colors-plus/main/docs/shop.svg)](https://plugins.bolsterfy.com/obsidian-plugins?ref=readme-explorer-colors-plus)

Explorer Colors Plus is free and complete: it has no paid version. The shop sells optional extras for some of my other plugins, one payment each, no subscription. [Book Studio Pro](https://plugins.bolsterfy.com/plugins/book-studio-pro?ref=readme-explorer-colors-plus) lays out a book ready to print, [Update Radar Pro](https://plugins.bolsterfy.com/plugins/update-radar-pro?ref=readme-explorer-colors-plus) takes your plugins back to a day that worked, and there are ready-made vaults for [a book](https://plugins.bolsterfy.com/plugins/kdp-book-vault?ref=readme-explorer-colors-plus) or [a thesis](https://plugins.bolsterfy.com/plugins/thesis-report-vault?ref=readme-explorer-colors-plus).

The settings tab ends with a short version of this list. It is fixed text: it loads nothing and sends nothing.

Follow new plugins and updates on X: [@luenpereza](https://x.com/luenpereza)

## Languages

**Interface languages:** English, 简体中文, 日本語, 한국어, Español, Deutsch, Français, Português (Brasil) and Русский, following Obsidian's language setting. A translation that reads wrong? [Open an issue](https://github.com/perezamadorluisenrique-gif/explorer-colors-plus/issues/new/choose) with the text and what it should say.

## Installation

In Obsidian, open **Settings -> Community plugins -> Browse** and search for "Explorer Colors Plus".
