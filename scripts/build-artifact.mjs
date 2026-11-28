// プレビュー用: アプリ全体を1つの HTML (CSS/JS インライン) にまとめる
// 使い方: node scripts/build-artifact.mjs <出力HTMLパス>
import { execSync } from 'node:child_process'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const out = process.argv[2]
if (!out) throw new Error('出力パスを指定してください')
execSync('npx vite build --mode preview --outDir dist-preview', { stdio: 'inherit', env: { ...process.env, VITE_PREVIEW: '1' } })
const dir = 'dist-preview/assets/'
const files = readdirSync(dir)
const css = files.filter((f) => f.endsWith('.css')).map((f) => readFileSync(dir + f, 'utf8')).join('\n')
let js = files.filter((f) => f.endsWith('.js')).map((f) => readFileSync(dir + f, 'utf8')).join('\n').replace(/<\/script/gi, '<\\/script')
// public/photos の画像を data URI に埋め込む (プレビューは外部ファイルを読めないため)
import { existsSync } from 'node:fs'
if (existsSync('dist-preview/photos')) {
  for (const f of readdirSync('dist-preview/photos')) {
    const uri = 'data:image/jpeg;base64,' + readFileSync('dist-preview/photos/' + f).toString('base64')
    js = js.split('/photos/' + f).join(uri)
  }
}
const html = `<title>地方シャトル</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700&display=swap">
<style>body{font-size:16px}\n${css}</style>
<div id="root"></div>
<script type="module">${js}</script>
`
writeFileSync(out, html)
console.log('wrote', out, (html.length / 1024).toFixed(0) + 'KB')
