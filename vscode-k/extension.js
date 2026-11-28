const vscode = require('vscode');
const cp = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const words = [
  'def', 'pub', 'mut', 'ret', 'set', 'class', 'enum', 'sizeof', 'break',
  'continue', 'ifd', 'else', 'for', 'while', 'true', 'false', 'init::exec',
  'init::isr', 'list::enum', 'safe::print', 'safe::getin', 'safe::nul',
  'safe::str', 'raw::asm', 'raw::inb', 'raw::inw', 'raw::outb', 'raw::outw',
  'i8', 'i16', 'i32', 'i64', 'u8', 'u16', 'u32', 'u64', 'f8', 'f16', 'f32',
  'f64', 'double', 'bool', 'char', 'byte', 'void', '$unpack->', '$entry->',
  '>>do', 'nul'
];

function compilerPath() {
  return vscode.workspace.getConfiguration('k').get('kccPath', 'kcc');
}

function parseDiagnostics(output, tempFile, document) {
  const result = [];
  const lines = output.split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^(error|warning) \((.*?):(\d+)(?::(\d+))?\): (.*)$/);
    if (!match || path.resolve(match[2]) !== path.resolve(tempFile)) continue;
    const row = Math.max(0, Number(match[3]) - 1);
    if (row >= document.lineCount) continue;
    const col = Math.max(0, Number(match[4] || 1) - 1);
    const lineText = document.lineAt(row);
    const start = Math.min(col, lineText.text.length);
    const end = Math.min(start + 1, lineText.text.length);
    const diagnostic = new vscode.Diagnostic(
      new vscode.Range(row, start, row, end),
      match[5],
      match[1] === 'error' ? vscode.DiagnosticSeverity.Error : vscode.DiagnosticSeverity.Warning
    );
    diagnostic.source = 'kcc';
    result.push(diagnostic);
  }
  return result;
}

function validateDocument(document, collection) {
  if (!vscode.workspace.getConfiguration('k').get('enableDiagnostics', true)) {
    collection.delete(document.uri);
    return;
  }
  if (document.languageId !== 'k' && document.languageId !== 'kl') return;

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kcc-vscode-'));
  const extension = path.extname(document.fileName) || (document.languageId === 'kl' ? '.kl' : '.k');
  const tempFile = path.join(tempDir, `document${extension}`);
  const outputFile = path.join(tempDir, 'document.s');
  const version = document.version;
  fs.writeFileSync(tempFile, document.getText());
  const args = ['-S', tempFile, `-I${path.dirname(document.fileName)}`, '-o', outputFile];

  cp.execFile(compilerPath(), args, { timeout: 10000, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
    try {
      const current = vscode.workspace.textDocuments.find(open => open.uri.toString() === document.uri.toString());
      if (!current || current.version !== version) return;
      const output = `${stderr || ''}\n${stdout || ''}`;
      if (error && error.code === 'ENOENT') {
        collection.set(document.uri, [new vscode.Diagnostic(
          new vscode.Range(0, 0, 0, 0),
          `Could not start kcc at "${compilerPath()}". Set k.kccPath to the compiler location.`,
          vscode.DiagnosticSeverity.Information
        )]);
      } else {
        collection.set(document.uri, parseDiagnostics(output, tempFile, document));
      }
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
}

function importCompletions(document, position) {
  const line = document.lineAt(position.line).text.slice(0, position.character);
  if (!/\$unpack->\s*<[^>]*$/.test(line)) return [];
  const roots = [];
  for (const folder of vscode.workspace.workspaceFolders || []) {
    roots.push(path.join(folder.uri.fsPath, 'lib'));
    roots.push(folder.uri.fsPath);
  }
  const items = new Map([['Safe', new vscode.CompletionItem('Safe', vscode.CompletionItemKind.Module)]]);
  for (const root of roots) {
    try {
      for (const name of fs.readdirSync(root)) {
        if (name.endsWith('.kl')) {
          items.set(name, new vscode.CompletionItem(name, vscode.CompletionItemKind.Module));
        }
      }
    } catch (_) {
    }
  }
  return [...items.values()];
}

function activate(context) {
  const diagnostics = vscode.languages.createDiagnosticCollection('k');
  context.subscriptions.push(diagnostics);
  const timers = new Map();
  const schedule = document => {
    if (timers.has(document.uri.toString())) clearTimeout(timers.get(document.uri.toString()));
    const delay = vscode.workspace.getConfiguration('k').get('diagnosticDelay', 500);
    timers.set(document.uri.toString(), setTimeout(() => {
      timers.delete(document.uri.toString());
      validateDocument(document, diagnostics);
    }, delay));
  };

  context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(schedule));
  context.subscriptions.push(vscode.workspace.onDidChangeTextDocument(event => schedule(event.document)));
  context.subscriptions.push(vscode.workspace.onDidSaveTextDocument(schedule));
  context.subscriptions.push(vscode.workspace.onDidCloseTextDocument(document => {
    const key = document.uri.toString();
    if (timers.has(key)) clearTimeout(timers.get(key));
    timers.delete(key);
    diagnostics.delete(document.uri);
  }));
  for (const document of vscode.workspace.textDocuments) schedule(document);
  context.subscriptions.push(vscode.languages.registerCompletionItemProvider(
    [{ language: 'k' }, { language: 'kl' }],
    {
      provideCompletionItems(document, position) {
        const imports = importCompletions(document, position);
        if (imports.length) return imports;
        return words.map(word => {
          const item = new vscode.CompletionItem(word, vscode.CompletionItemKind.Keyword);
          item.insertText = word;
          return item;
        });
      }
    },
    '.', ':', '<'
  ));
}

function deactivate() {}

module.exports = { activate, deactivate };
