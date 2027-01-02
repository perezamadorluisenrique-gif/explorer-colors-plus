# Changelog

The release workflow uses the section named after the version being released
as the release description, so every version needs one. `npm version <x.y.z>`
renames the `Unreleased` heading below to that version.

## Unreleased

- Phones and tablets: saved colors now show as soon as Obsidian opens, without turning the plugin off and on (#19).

## 0.2.1

- Settings: a last row in the list of other plugins opens my shop. This plugin stays free and has no paid version.

## 0.2.0

- Interface available in 8 more languages (Simplified Chinese, Japanese, Korean, Spanish, German, French, Brazilian Portuguese and Russian), following Obsidian's language setting.

## 0.1.2

- Fixed the Set color dialog showing blank boxes instead of color swatches: Obsidian's button background was overriding the swatch color, in every theme.

## 0.1.1

- Needs Obsidian 1.2.7 or later (was 1.0.0). Older versions build the file explorer differently, so no color ever showed there, and the color picker failed to open.
- On Obsidian versions without CSS `color-mix()`, background colors set as hex still show, at the chosen strength.

## 0.1.0

- First release: set a color on any file or folder from the file explorer menu or a command, with an editable palette, text and/or background colors, cascading to the items inside folders, colors that follow renames and moves, and a one-click import from File Color.
