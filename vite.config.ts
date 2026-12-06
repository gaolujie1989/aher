import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';
import { version } from './package.json';

const repository = 'https://github.com/gaolujie1989/aher';

export default defineConfig({
  build: { target: 'es2022' },
  plugins: [monkey({
    entry: 'src/main.ts',
    userscript: {
      name: 'Aher · MissAV 页面增强',
      namespace: repository,
      version,
      description: '在不同窗口宽度下提供前进或后退 1、5 分钟的按钮，完整显示视频列表标题。',
      match: ['https://*.missav.ai/*'],
      'run-at': 'document-end',
      grant: 'none',
      noframes: true,
    },
    build: { fileName: 'aher.user.js', autoGrant: false },
  })],
});
