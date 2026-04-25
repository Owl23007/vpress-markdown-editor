import * as path from "path";
import * as vscode from "vscode";
import { EditorMode } from "./constants";

export interface WebviewHtmlOptions {
  context: vscode.ExtensionContext;
  document: vscode.TextDocument;
  mode: EditorMode;
  webview: vscode.Webview;
}

export function getWebviewHtml(options: WebviewHtmlOptions): string {
  const { context, document, mode, webview } = options;
  const nonce = getNonce();
  const vditorRoot = vscode.Uri.joinPath(context.extensionUri, "node_modules", "vditor");
  const vditorDist = vscode.Uri.joinPath(vditorRoot, "dist");
  const vditorCssUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "index.css"));
  const vditorJsUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "index.min.js"));
  const vditorI18nUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "js", "i18n", "zh_CN.js"));
  const vditorLuteUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "js", "lute", "lute.min.js"));
  const vditorIconUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "js", "icons", "ant.js"));
  const vditorCdnUri = webview.asWebviewUri(vditorRoot);
  const media = (name: string) => webview.asWebviewUri(vscode.Uri.joinPath(context.extensionUri, "media", name));

  return /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} data: https: http:; font-src ${webview.cspSource}; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}' ${webview.cspSource};">
  <link nonce="${nonce}" rel="stylesheet" href="${vditorCssUri}">
  <link nonce="${nonce}" rel="stylesheet" href="${media("editor.css")}">
  <title>VPress Markdown Editor</title>
</head>
<body>
  <div id="editor"></div>
  <script nonce="${nonce}">
    window.__VPRESS_MARKDOWN_EDITOR__ = {
      mode: ${JSON.stringify(mode)},
      cdn: ${JSON.stringify(vditorCdnUri.toString())},
      lutePath: ${JSON.stringify(vditorLuteUri.toString())},
      documentDir: ${JSON.stringify(path.dirname(document.uri.fsPath).replace(/\\/g, "/"))}
    };
  </script>
  <script nonce="${nonce}" src="${vditorJsUri}"></script>
  <script nonce="${nonce}" src="${vditorI18nUri}"></script>
  <script nonce="${nonce}" id="vditorIconScript" src="${vditorIconUri}"></script>
  <script nonce="${nonce}" src="${media("markdownModel.js")}"></script>
  <script nonce="${nonce}" src="${media("imageLayer.js")}"></script>
  <script nonce="${nonce}" src="${media("htmlLayout.js")}"></script>
  <script nonce="${nonce}" src="${media("historyBridge.js")}"></script>
  <script nonce="${nonce}" src="${media("modeState.js")}"></script>
  <script nonce="${nonce}" src="${media("editor.js")}"></script>
</body>
</html>`;
}

function getNonce(): string {
  const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let text = "";

  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }

  return text;
}
