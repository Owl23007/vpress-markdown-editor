(function () {
  function protectMarkdownSource(value) {
    return value
      .replace(/<script\b([^>]*)>/gi, "\\<script$1\\>")
      .replace(/<\/script>/gi, "\\</script\\>")
      .replace(/^(\s*)<([A-Z][\w.:-]*)([^>\n]*?)(\/?)>\s*$/gm, "$1\\<$2$3$4\\>");
  }

  function restoreMarkdownSource(value) {
    return value
      .replace(/\\<script([^>]*)\\>/gi, "<script$1>")
      .replace(/\\<\/script\\>/gi, "</script>")
      .replace(/\\<([A-Z][\w.:-]*)([^>\n]*?)(\/?)\\>/gm, "<$1$2$3>");
  }

  function normalizeResourceLinks(value, documentDir) {
    return value
      .replace(
        /https:\/\/file%2B\.vscode-resource\.vscode-cdn\.net\/([^\s)\]>"]+)/gi,
        (match, encodedPath) => {
          try {
            const filePath = decodeURIComponent(encodedPath.split("#")[0].split("?")[0]).replace(/\\/g, "/");
            return toRelativePath(filePath, documentDir);
          } catch (_error) {
            return match;
          }
        }
      )
      .replace(/(!\[[^\]]*]\()(file:\/\/\/)?([A-Za-z]:[\\/][^)]+)(\))/g, (_match, open, _fileScheme, filePath, close) => {
        return `${open}${toRelativePath(filePath.replace(/\\/g, "/"), documentDir)}${close}`;
      });
  }

  function toRelativePath(filePath, documentDir) {
    const normalizedDocumentDir = (documentDir || "").replace(/\\/g, "/").replace(/\/+$/, "");
    const normalizedFilePath = filePath.replace(/^\/([A-Za-z]:\/)/, "$1").replace(/\/+$/, "");

    if (!normalizedDocumentDir || !normalizedFilePath.toLowerCase().startsWith(`${normalizedDocumentDir.toLowerCase()}/`)) {
      return normalizedFilePath;
    }

    return `./${normalizedFilePath.slice(normalizedDocumentDir.length + 1)}`;
  }

  window.VpressMarkdownModel = {
    normalizeResourceLinks,
    protectMarkdownSource,
    restoreMarkdownSource
  };
})();
