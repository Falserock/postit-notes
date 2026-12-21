# Post-It-Notes

An Obsidian plugin that turns sections of your notes into coloured Post-its. Each Post-it gets a soft coloured background, rounded corners, a shadow, and a small cartoon animal in the corner.

## How to make a Post-it

### Option 1: Type it

Put `--` on its own line above and below the text you want to turn into a Post-it. A colour picker pops up. Click a colour and the Post-it appears.

```
--
Remember to submit the assignment.
--
```

You can also type the colour yourself:

```
--yellow--
Remember to submit the assignment.
--
```

You can use any colour name from the picker (for example `yellow`, `mint`, `pink`, `sky`, `lavender`, `peach`) or a hex code with six digits like `--#ff8800--`.

### Option 2: Use the menu

Click inside a paragraph or select some lines, then use any of these:

- Right-click and choose **Colour Post-it**
- Click the highlighter icon in the left sidebar
- Open the command palette and run **Colour Post-it / selected lines**

Then click a colour dot.

## How to remove a Post-it

- Open the colour picker inside the Post-it and click the crossed-out circle, or
- Open the command palette and run **Remove colour from the Post-it I'm in**.

## Good to know

- The `--` lines must be on their own line.
- Post-its work in both Live Preview and Reading mode. In Live Preview the `--` lines hide when your cursor is outside the Post-it.
- The corner animal changes with the colour of the Post-it.
- Code blocks inside a Post-it get a slightly darker background so they stand out.

## Settings

- **Cute animal mascots:** turn the corner animals on or off.
- **Show colour dots when I select text:** pops up the colour picker as soon as you select text. Off by default.
- **Colour strength:** lower is a softer pastel.
- **Colours:** add or edit your own colours, one per line as `name: #hex`.
- **Reset colours to the default set:** brings back the original colours.

## Install

This plugin is not in the Obsidian community list yet, so install it with BRAT:

1. In Obsidian, go to **Settings → Community plugins**, then install and enable **BRAT**.
2. In BRAT's settings, choose **Add beta plugin**.
3. Paste `https://github.com/YOURUSERNAME/postit-notes` and click **Add plugin**.
4. Turn on **Post-It-Notes** in Community plugins.

## Author

Made by Katy.

## License

MIT
