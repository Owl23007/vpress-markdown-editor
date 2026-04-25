# VPress Markdown Editor

[![VS Code](https://img.shields.io/badge/VS%20Code-Custom%20Editor-007ACC?logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/api/extension-guides/custom-editors)
[![Vditor](https://img.shields.io/badge/Editor-Vditor-3b82f6)](https://github.com/Vanessa219/vditor)
[![VitePress](https://img.shields.io/badge/Markdown-VitePress-646CFF?logo=vite&logoColor=white)](https://vitepress.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

Chinese documentation: [README.md](./README.md)

A Vditor-based VS Code custom editor for Markdown files, designed for VitePress projects.

The extension registers `.md` files with `VPress Markdown Editor` as the default custom editor. After launching the Extension Development Host, Markdown files open directly in the Vditor editor.

## Features

- Uses VS Code Custom Editor to provide a dedicated Markdown editing surface.
- Runs Vditor inside a Webview with WYSIWYG, instant rendering, and split-view modes.
- Loads Vditor assets locally to avoid CDN latency.
- Targets VitePress compatibility, starting with preserving frontmatter, containers, and Vue component tags.
- Falls back to split-view mode for large files to avoid slow WYSIWYG startup.

## Development

```bash
pnpm install
pnpm run compile
```

Open this folder in VS Code and press `F5` to launch the Extension Development Host. Use `examples/vitepress.zh-CN.md` to test Chinese content and VitePress syntax.

## Current Goals

1. Edit normal Markdown with Vditor.
2. Load Vditor static assets locally.
3. Preserve VitePress syntax during editing and saving.
4. Fall back to split-view mode for large files.

## Roadmap

1. Render visual blocks for `::: tip`, `::: warning`, `::: danger`, and `::: details`.
2. Add placeholder previews for Vue component tags such as `<MyComponent />`.
3. Parse imports from the current document to identify component sources.
4. Integrate with the workspace Vite dev server and preview real components in an iframe.

## References

- [VS Code Custom Editors](https://code.visualstudio.com/api/extension-guides/custom-editors)
- [VS Code Webview API](https://code.visualstudio.com/api/extension-guides/webview)
- [Vditor](https://github.com/Vanessa219/vditor)
- [VitePress Markdown Extensions](https://vitepress.dev/guide/markdown)
