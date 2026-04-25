# VPress Markdown Editor

[![VS Code](https://img.shields.io/badge/VS%20Code-Custom%20Editor-007ACC?logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/api/extension-guides/custom-editors)
[![Vditor](https://img.shields.io/badge/Editor-Vditor-3b82f6)](https://github.com/Vanessa219/vditor)
[![VitePress](https://img.shields.io/badge/Markdown-VitePress-646CFF?logo=vite&logoColor=white)](https://vitepress.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

一个基于 Vditor 的 VS Code Markdown 自定义编辑器，目标是让 VitePress 项目里的 `.md` 文件可以直接用所见即所得方式编辑。

英文文档：[README.en.md](./README.en.md)

当前插件已经把 `.md` 注册为默认自定义编辑器。启动 Extension Development Host 后，打开 Markdown 文件会优先进入 `VPress Markdown Editor`。

## 特性

- 使用 VS Code Custom Editor 接管 Markdown 编辑体验。
- 在 Webview 中加载 Vditor，提供所见即所得、即时渲染和分屏模式。
- 本地加载 Vditor 静态资源，减少 CDN 和网络带来的启动延迟。
- 面向 VitePress 语法演进，优先保证 frontmatter、container、Vue 组件标签不被破坏。
- 大文件自动降级到分屏模式，避免 WYSIWYG 初始化过慢。

## 开发

```bash
pnpm install
pnpm run compile
```

然后在 VS Code 中打开本目录，按 `F5` 启动 Extension Development Host。测试中文内容和 VitePress 语法。

## 当前目标

1. 使用 Vditor 编辑普通 Markdown。
2. 本地加载 Vditor 静态资源，避免 CDN 带来的慢启动。
3. 保留 VitePress 语法，不破坏 frontmatter、container、Vue 组件标签。
4. 大文件自动降级到分屏模式。

## 后续路线

1. 为 `::: tip`、`::: warning`、`::: danger`、`::: details` 添加可视化块。
2. 为 `<MyComponent />` 这类 Vue 组件提供占位预览。
3. 解析当前项目 import，识别组件来源。
4. 接入 Vite dev server，用 iframe 预览真实组件。

## 参考

- [VS Code Custom Editors](https://code.visualstudio.com/api/extension-guides/custom-editors)
- [VS Code Webview API](https://code.visualstudio.com/api/extension-guides/webview)
- [Vditor](https://github.com/Vanessa219/vditor)
- [VitePress Markdown Extensions](https://vitepress.dev/guide/markdown)
