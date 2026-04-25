import * as path from "path";
import * as vscode from "vscode";
import { EditorMode, viewType } from "./constants";
import { resolveEditorMode } from "./editorMode";
import { normalizeWebviewResourceLinks, resolveImageUri } from "./resourceLinks";
import { getWebviewHtml } from "./webviewHtml";

// 实现 vscode 的 CustomTextEditorProvider
export class VpressMarkdownEditorProvider implements vscode.CustomTextEditorProvider {
  public static register(context: vscode.ExtensionContext): vscode.Disposable {
    const provider = new VpressMarkdownEditorProvider(context);

    // 注册自定义编辑器提供者，指定 viewType 和 provider 实例
    return vscode.window.registerCustomEditorProvider(viewType, provider, {
      webviewOptions: {
        // 保持 Webview 的上下文，即使它被隐藏了也不销毁，这样切换回编辑器时状态可以保持不变
        retainContextWhenHidden: true 
       },
      supportsMultipleEditorsPerDocument: false
    });
  }

  private constructor(private readonly context: vscode.ExtensionContext) {}

  public async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken
  ): Promise<void> {
    const webview = webviewPanel.webview;
    this.configureWebview(webview, document);
    webview.html = getWebviewHtml({
      context: this.context,
      document,
      mode: this.getInitialMode(document),
      webview
    });

    const updateWebview = () => {
      const normalizedText = normalizeWebviewResourceLinks(document, document.getText());

      if (normalizedText !== document.getText()) {
        void this.updateTextDocument(document, normalizedText);
        return;
      }

      webview.postMessage({
        type: "setText",
        text: normalizedText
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
          if (typeof message.text === "string") {
            const normalizedText = normalizeWebviewResourceLinks(document, message.text);
            if (normalizedText !== document.getText()) {
              await this.updateTextDocument(document, normalizedText);
            }
          }
          break;
        case "resolveImage":
          if (typeof message.requestId === "string" && typeof message.src === "string") {
            webview.postMessage({
              type: "resolvedImage",
              requestId: message.requestId,
              src: message.src,
              resolvedSrc: resolveImageUri(webview, document, message.src)
            });
          }
          break;
        case "modeChanged":
          if (isEditorMode(message.mode)) {
            await this.context.workspaceState.update(this.getModeStorageKey(document), message.mode);
          }
          break;
        case "undo":
          await vscode.commands.executeCommand("undo");
          break;
        case "redo":
          await vscode.commands.executeCommand("redo");
          break;
      }
    });
  }

  private configureWebview(webview: vscode.Webview, document: vscode.TextDocument): void {
    const vditorRoot = vscode.Uri.joinPath(this.context.extensionUri, "node_modules", "vditor");
    const mediaRoot = vscode.Uri.joinPath(this.context.extensionUri, "media");
    const workspaceRoots = vscode.workspace.workspaceFolders?.map((folder) => folder.uri) ?? [];
    const documentRoot = vscode.Uri.file(path.dirname(document.uri.fsPath));

    webview.options = {
      enableScripts: true,
      localResourceRoots: [vditorRoot, mediaRoot, documentRoot, ...workspaceRoots]
    };
  }

  private getInitialMode(document: vscode.TextDocument): EditorMode {
    const config = vscode.workspace.getConfiguration("vpressMarkdown");
    const defaultMode = this.context.workspaceState.get<EditorMode>(
      this.getModeStorageKey(document),
      config.get<EditorMode>("defaultMode", "wysiwyg")
    );
    const largeFileThresholdKb = config.get<number>("largeFileThresholdKb", 1024);
    const vitePressSafeMode = config.get<boolean>("vitePressSafeMode", true);
    const text = document.getText();
    const fileSizeKb = Buffer.byteLength(text, "utf8") / 1024;

    return resolveEditorMode(text, defaultMode, fileSizeKb, largeFileThresholdKb, vitePressSafeMode);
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

  private getModeStorageKey(document: vscode.TextDocument): string {
    return `mode:${document.uri.toString()}`;
  }
}

function isEditorMode(mode: unknown): mode is EditorMode {
  return mode === "wysiwyg" || mode === "ir" || mode === "sv";
}
