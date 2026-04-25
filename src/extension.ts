import * as vscode from "vscode";
import { VpressMarkdownEditorProvider } from "./vditorEditor";

// 这个方法在扩展被激活时调用
// 扩展被激活的条件是第一次执行命令或第一次打开与扩展相关联的文件
export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(VpressMarkdownEditorProvider.register(context));
}

// 这个方法在扩展被停用时调用
export function deactivate() {}
