# I got ADHD

书房与书页平台游戏。这条功能分支从原有 Canvas 游戏逐步迁移。

## 开发与构建

使用 Node.js 22。运行 `npm install` 后，`npm run dev` 启动开发服务，`npm run build` 生成 `dist/`，`npm run preview` 预览构建。Vite 的公开路径是 `/I-got-ADHD/`，发布 GitHub Pages 时使用 `dist/`。

`src/main.js` 是游戏入口，`src/style.css` 管理页面样式。音频沿用根目录的完整循环 WAV，由 Vite 打包，不依赖 CDN。原始版本可从 `backup/pre-narrative-overhaul` 恢复。
