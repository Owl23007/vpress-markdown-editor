import * as path from "path";
import * as vscode from "vscode";

export function resolveImageUri(
  webview: vscode.Webview,
  document: vscode.TextDocument,
  imageSrc: string
): string | undefined {
  if (/^(?:https?:|data:|vscode-webview-resource:|file\+\.vscode-resource)/i.test(imageSrc)) {
    return undefined;
  }

  const cleanSrc = decodeURIComponent(imageSrc.split("#")[0].split("?")[0]).replace(/^file:\/\//i, "");
  const normalizedSrc = cleanSrc.replace(/\\/g, path.sep);
  const documentDir = path.dirname(document.uri.fsPath);
  const workspaceDir = vscode.workspace.getWorkspaceFolder(document.uri)?.uri.fsPath;

  let imagePath: string;
  if (/^[/\\][^/\\]/.test(normalizedSrc) && workspaceDir) {
    imagePath = path.resolve(workspaceDir, normalizedSrc.slice(1));
  } else if (path.isAbsolute(normalizedSrc)) {
    imagePath = normalizedSrc;
  } else if (normalizedSrc.startsWith(`.${path.sep}`) || normalizedSrc.startsWith(`..${path.sep}`)) {
    imagePath = path.resolve(documentDir, normalizedSrc);
  } else if (workspaceDir) {
    imagePath = path.resolve(workspaceDir, normalizedSrc);
  } else {
    imagePath = path.resolve(documentDir, normalizedSrc);
  }

  return webview.asWebviewUri(vscode.Uri.file(imagePath)).toString();
}

export function normalizeWebviewResourceLinks(document: vscode.TextDocument, text: string): string {
  return text.replace(
    /https:\/\/file%2B\.vscode-resource\.vscode-cdn\.net\/([^\s)\]>"]+)/gi,
    (match, encodedPath: string) => {
      const filePath = decodeWebviewResourcePath(encodedPath);
      return filePath ? toMarkdownRelativePath(document, filePath) : match;
    }
  );
}

function decodeWebviewResourcePath(encodedPath: string): string | undefined {
  try {
    const withoutQuery = encodedPath.split("#")[0].split("?")[0];
    let decoded = decodeURIComponent(withoutQuery).replace(/\//g, path.sep);

    if (/^\\[A-Za-z]:\\/.test(decoded)) {
      decoded = decoded.slice(1);
    }

    return decoded;
  } catch {
    return undefined;
  }
}

function toMarkdownRelativePath(document: vscode.TextDocument, filePath: string): string {
  const documentDir = path.dirname(document.uri.fsPath);
  let relativePath = path.relative(documentDir, filePath).replace(/\\/g, "/");

  if (!relativePath.startsWith(".")) {
    relativePath = `./${relativePath}`;
  }

  return relativePath;
}
