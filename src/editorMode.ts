import { EditorMode } from "./constants";

export function resolveEditorMode(
  text: string,
  defaultMode: EditorMode,
  fileSizeKb: number,
  largeFileThresholdKb: number,
  vitePressSafeMode: boolean
): EditorMode {
  if (fileSizeKb > largeFileThresholdKb) {
    return "sv";
  }

  if (vitePressSafeMode && defaultMode !== "ir" && hasVitePressUnsafeSyntax(text)) {
    return "sv";
  }

  return defaultMode;
}

function hasVitePressUnsafeSyntax(text: string): boolean {
  return /^---\s*$/m.test(text) ||
    /^:::\s*\w+/m.test(text) ||
    /<script\b[^>]*\bsetup\b/i.test(text) ||
    /^<[A-Z][\w.:-]*(?:\s|\/?>)/m.test(text) ||
    /<\/?[a-z][\w:-]*(?:\s[^>]*)?>/i.test(text);
}
