import * as vscode from "vscode";

// 定义一个唯一的 viewType，用于标识自定义编辑器
const viewType = "vpressMarkdown.editor";

// 实现 CustomTextEditorProvider 接口，提供自定义编辑器的功能
export class VpressMarkdownEditorProvider implements vscode.CustomTextEditorProvider {
  public static register(context: vscode.ExtensionContext): vscode.Disposable {
    const provider = new VpressMarkdownEditorProvider(context);

    return vscode.window.registerCustomEditorProvider(viewType, provider, {
      webviewOptions: {
        retainContextWhenHidden: true
      },
      supportsMultipleEditorsPerDocument: false
    });
  }

  // 使用单例模式，确保每个文档只有一个编辑器实例
  private constructor(private readonly context: vscode.ExtensionContext) {}

  // 实现 resolveCustomTextEditor 方法，处理编辑器的创建和消息通信
  public async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken
  ): Promise<void> {
    const webview = webviewPanel.webview;
    const vditorRoot = vscode.Uri.joinPath(this.context.extensionUri, "node_modules", "vditor");
    const vditorDist = vscode.Uri.joinPath(vditorRoot, "dist");
    const mediaRoot = vscode.Uri.joinPath(this.context.extensionUri, "media");

    webview.options = {
      enableScripts: true,
      localResourceRoots: [vditorRoot, mediaRoot]
    };

    webview.html = this.getHtml(webview, document);

    const updateWebview = () => {
      webview.postMessage({
        type: "setText",
        text: document.getText()
      });
    };

    const documentChangeSubscription = vscode.workspace.onDidChangeTextDocument((event) => {
      if (event.document.uri.toString() === document.uri.toString()) {
        updateWebview();
      }
    });

    webviewPanel.onDidDispose(() => {
      documentChangeSubscription.dispose();
    });

    webview.onDidReceiveMessage(async (message) => {
      switch (message.type) {
        case "ready":
          updateWebview();
          break;
        case "update":
          if (typeof message.text === "string" && message.text !== document.getText()) {
            await this.updateTextDocument(document, message.text);
          }
          break;
      }
    });
  }

  private async updateTextDocument(document: vscode.TextDocument, text: string): Promise<boolean> {
    const edit = new vscode.WorkspaceEdit();
    const fullRange = new vscode.Range(
      document.positionAt(0),
      document.positionAt(document.getText().length)
    );

    edit.replace(document.uri, fullRange, text);
    return vscode.workspace.applyEdit(edit);
  }

  // 生成编辑器的 HTML 内容，包含必要的资源链接和安全策略
  private getHtml(webview: vscode.Webview, document: vscode.TextDocument): string {
    const nonce = getNonce();
    const config = vscode.workspace.getConfiguration("vpressMarkdown");
    const defaultMode = config.get<"wysiwyg" | "ir" | "sv">("defaultMode", "wysiwyg");
    const largeFileThresholdKb = config.get<number>("largeFileThresholdKb", 1024);
    const fileSizeKb = Buffer.byteLength(document.getText(), "utf8") / 1024;
    const mode = fileSizeKb > largeFileThresholdKb ? "sv" : defaultMode;

    const vditorRoot = vscode.Uri.joinPath(this.context.extensionUri, "node_modules", "vditor");
    const vditorDist = vscode.Uri.joinPath(vditorRoot, "dist");
    const vditorCssUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "index.css"));
    const vditorJsUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "index.min.js"));
    const vditorI18nUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "js", "i18n", "zh_CN.js"));
    const vditorLuteUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "js", "lute", "lute.min.js"));
    const vditorIconUri = webview.asWebviewUri(vscode.Uri.joinPath(vditorDist, "js", "icons", "ant.js"));
    const vditorCdnUri = webview.asWebviewUri(vditorRoot);
    const editorCssUri = webview.asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, "media", "editor.css"));
    const editorJsUri = webview.asWebviewUri(vscode.Uri.joinPath(this.context.extensionUri, "media", "editor.js"));

    return /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource} data:; font-src ${webview.cspSource}; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}' ${webview.cspSource};">
  <link nonce="${nonce}" rel="stylesheet" href="${vditorCssUri}">
  <link nonce="${nonce}" rel="stylesheet" href="${editorCssUri}">
  <title>VPress Markdown Editor</title>
</head>
<body>
  <div id="editor"></div>
  <script nonce="${nonce}">
    window.__VPRESS_MARKDOWN_EDITOR__ = {
      mode: ${JSON.stringify(mode)},
      cdn: ${JSON.stringify(vditorCdnUri.toString())},
      lutePath: ${JSON.stringify(vditorLuteUri.toString())}
    };
  </script>
  <script nonce="${nonce}" src="${vditorJsUri}"></script>
  <script nonce="${nonce}" src="${vditorI18nUri}"></script>
  <script nonce="${nonce}" id="vditorIconScript" src="${vditorIconUri}"></script>
  <script nonce="${nonce}" src="${editorJsUri}"></script>
</body>
</html>`;
  }
}

// 生成一个随机的 nonce，用于增强内容安全策略
function getNonce(): string {
  const possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let text = "";

  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }

  return text;
}
