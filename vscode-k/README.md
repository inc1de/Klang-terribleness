# K Language for VS Code

The K extension supports `.k` programs and `.kl` libraries with syntax highlighting, comment toggling, snippets, file icons, completions, and diagnostics from `kcc`.

## Diagnostics

The extension runs the configured compiler on the current editor contents and shows compiler errors and warnings in the Problems panel. Diagnostics refresh as you edit. The extension writes a temporary source copy for each compiler invocation and removes it after completion.

Install `kcc` and make sure it is on `PATH`, or set `k.kccPath` to its executable path in VS Code settings. `k.enableDiagnostics` turns compiler diagnostics on or off. `k.diagnosticDelay` controls the delay before a refresh and defaults to 500 milliseconds.

## Completions

Completions include K syntax and built-in types. After `$unpack-> <`, the extension suggests `Safe` and `.kl` files from the open workspace and its `lib` directory.

## Snippets

The extension includes snippets for entry functions, functions, interrupt handlers, output, conditions, loops, classes, and enums. Use the snippet picker or type a snippet prefix and accept a completion.

The extension package declares `icons/extension-icon.png` as its Marketplace icon. K and KL source files use the separate file icons from the K File Icons theme.

## Install from this folder

Open this folder as a VS Code extension project and press F5 to launch an Extension Development Host. The extension manifest is `package.json`.

To show the K and KL icons in the Explorer, install the packaged extension and run **Preferences: File Icon Theme**, then select **K File Icons**. VS Code keeps the active file icon theme as a user setting, so installing or updating the extension does not switch themes automatically.

Repository: https://github.com/sickbssick/Klang
