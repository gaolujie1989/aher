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
      description: '可拖动的悬浮跳转按钮，支持前进和后退 10 秒、1 分钟和 5 分钟，并可一键展开列表标题。',
      match: ['https://*.missav.ai/*'],
      'run-at': 'document-end',
      grant: 'none',
      noframes: true,
    },
    build: { fileName: 'aher.user.js', autoGrant: false },
  })],
});
