// The source of the message keys and the fallback language. Every other file in
// this folder must have exactly these keys and the same {placeholders}; the
// build fails on a missing or extra key and `tests/i18n.test.ts` checks the rest.
// Not here: the names of the colors in the palette, which the user writes.
const en = {
  // Commands and the file menu
  'command.setColor': 'Set color of the active file',
  'command.setFolderColor': "Set color of the active file's folder",
  'command.clearColor': 'Clear color of the active file',
  'menu.setColor': 'Set color',

  // The color dialog
  'modal.title': 'Set color: {name}',
  'modal.inherits': 'Inherits its color from {path}.',
  'modal.cascade.name': 'Color everything inside',
  'modal.cascade.descOn': 'Follows the setting (on) unless you choose.',
  'modal.cascade.descOff': 'Follows the setting (off) unless you choose.',
  'modal.cascade.follow': 'Follow the setting',
  'modal.cascade.yes': 'Yes',
  'modal.cascade.no': 'No',
  'modal.emptyPalette': 'The palette is empty. Add colors in the settings, or pick a custom color.',
  'modal.custom': 'Custom color',
  'modal.use': 'Use',
  'modal.clear': 'Clear color',

  // Import from File Color
  'import.noData': 'File Color has no saved data in this vault.',
  'import.unreadable': 'Could not read the data file of File Color.',
  'import.noColors': 'The data file of File Color has no colors in it.',
  'import.done': 'Imported {colors} colors and {palette} palette entries.',
  'import.doneSkipped': 'Imported {colors} colors and {palette} palette entries, skipped {skipped} that could not be converted.',

  // Settings
  'mode.text': 'Text',
  'mode.background': 'Background',
  'mode.both': 'Text and background',
  'heading.appearance': 'Appearance',
  'heading.palette': 'Palette',
  'heading.migration': 'Migration',
  'setting.applyTo.name': 'Apply color to',
  'setting.applyTo.desc': 'The text of the item, its background, or both. A palette entry can override this with "| text", "| background" or "| both".',
  'setting.strength.name': 'Background strength',
  'setting.strength.desc': 'How strong the background tint is, in percent. The tint is translucent so it works in light and dark themes.',
  'setting.cascade.name': 'Color everything inside folders',
  'setting.cascade.desc': 'A colored folder also colors the files and folders inside it, unless they have a color of their own. Each folder can override this when you set its color.',
  'setting.palette.name': 'Palette',
  'setting.palette.desc': 'One color per line: Name: #hex. Optionally add | text, | background or | both. Renaming a color keeps the items that use it.',
  'setting.reset.name': 'Reset the palette',
  'setting.reset.desc': 'Restore the default colors. Items using a color that is not in the palette stop being colored until you add it back.',
  'setting.import.name': 'Import from File Color',
  'setting.import.desc': 'Reads the palette and colors saved by File Color in this vault and adds them here. Run it once; running it again does no harm.',
  'button.reset': 'Reset',
  'button.import': 'Import',
} as const;

export default en;
