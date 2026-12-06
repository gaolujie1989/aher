# Aher

适用于 ScriptCat 的 MissAV 页面增强脚本。[下载已发布版本](https://github.com/gaolujie1989/aher/releases/latest/download/aher.user.js)

## 开发与构建

需要 Node.js 24 或更新版本和 pnpm。

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
```

脚本入口为 `src/main.ts`，播放器逻辑位于 `src/features/seek-controls.ts`，页面样式位于 `src/aher.css`。Vite 将它们打包到一个 `dist/aher.user.js`，可直接导入脚本猫。

`package.json` 的 `version` 会写入 userscript 元数据。版本变更合入 `main` 后，GitHub Actions 会构建、校验并发布对应版本的安装文件。
