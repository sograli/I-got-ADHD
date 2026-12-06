# I got ADHD

二十页叙事书。可以读完阿澄的故事，也可以跟着散开的字进入书页平台、自动跑酷和三维世界。

## 启动与构建

使用 Node.js 22。运行 `npm install` 安装依赖，`npm test` 验证规则，`npm run dev` 启动开发服务。运行 `npm run build` 生成 `dist/`，用 `npm run preview` 预览。GitHub Pages 的公开路径是 `/I-got-ADHD/`，应发布构建生成的完整 `dist/`。

- `src/main.js` 保留书房投影、Canvas 平台物理和角色绘制。
- `src/core/game-state.js` 管理状态、时间、实体页码、沉浸进度和结局。
- `src/data/story.js` 保存故事。文字系统从当前段落生成平台字符。
- `src/scenes/world-3d.js` 使用本地打包的 Three.js，角色使用程序化关节模型，中文螺旋采用随项目打包的汉字笔画生成有厚度的网格。WebGL 不可用时回退到书页跑酷。
- `Adventure_Seamless_Loop_Full_Mix.wav` 是用户提供的完整混音，由 Vite 打包。首次操作解锁音频。

键盘左右移动、空格跳跃、F 尝试脱离、E 释放技能。手机使用页面上的对应按钮。每读五页后重新打开书，可按住深呼吸三秒或进入游戏线。

备份分支为 `backup/pre-narrative-overhaul`。功能分支审查前，原试玩站仍使用 `main`。
