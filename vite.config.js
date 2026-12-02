import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import viteString from 'vite-plugin-string'
import Markdown from 'unplugin-vue-markdown/vite'
import anchor from 'markdown-it-anchor'
import toc from 'markdown-it-toc-done-right'


//backend url
const branch = process.env.CF_PAGES_BRANCH ??'local'
const sha = process.env.CF_PAGES_COMMIT_SHA ?? 'local'

const isLocal = branch == 'local'
  ? 'http://localhost:8787'
  : 'https://preview.api.cardspot.mtf.lgbt'

const backendURL = branch !== 'dev'&& branch !== 'local'
    ? 'https://api.cardspot.mtf.lgbt'
    : isLocal

console.log('Current branch:', branch)
console.log('Backend URL:', backendURL)

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  return {
    define: {
        'import.meta.env.VITE_BACKEND_URL': JSON.stringify(backendURL),
        'import.meta.env.VITE_COMMIT_SHA': JSON.stringify(sha)
    },
    plugins: [
      Markdown({
        include: 'src/views/**/*.md',
        markdownItOptions: {
          typographer: false,
        },
        markdownItSetup(md) {
          md.use(anchor)
          md.use(toc, { containerClass: 'toc' })
        },
        // html: true 等选项按需补充
      }),
      vue({
        include: [/\.vue$/, /\.md$/],
        template: {
          compilerOptions: {
            // 将所有以 m3e- 开头的标签视为自定义元素
            isCustomElement: (tag) => tag.startsWith('m3e-')
          }
        }
      }),
      vueDevTools(),
      viteString({
        include: '**/*.md',
        exclude: 'src/views/**/*.md'
      }),
    ],
    // 完美的动态 Base 配置：build 时用 /blog/，本地 dev 用 /
    base: '/',
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
  }
})
