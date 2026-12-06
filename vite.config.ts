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
      description: '悬浮前进和后退 1、5 分钟的按钮，可一键展开或还原视频列表标题。',
      match: ['https://*.missav.ai/*'],
      'run-at': 'document-end',
      grant: 'none',
      noframes: true,
    },
    build: { fileName: 'aher.user.js', autoGrant: false },
  })],
});
