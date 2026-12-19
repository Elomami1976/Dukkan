#!/usr/bin/env node
// يتأكد أن رقم الإصدار واحد في كل المواضع. الاختلاف يجعل زر فحص التحديثات
// يقارن برقم خاطئ، فيقول للمحل إنه محدَّث وهو ليس كذلك.
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const root = join(__dirname, '..')
const read = name => readFileSync(join(root, name), 'utf8')

const sources = [
  ['package.json', JSON.parse(read('package.json')).version],
  ['src-tauri/tauri.conf.json', JSON.parse(read('src-tauri/tauri.conf.json')).version],
  ['src-tauri/Cargo.toml', (/^version = "(.+)"$/m.exec(read('src-tauri/Cargo.toml')) || [])[1]],
  ['src/lib/version.ts', (/^export const APP_VERSION = '(.+)'$/m.exec(read('src/lib/version.ts')) || [])[1]],
]

const missing = sources.filter(([, value]) => !value)
if (missing.length) {
  console.error('تعذر قراءة رقم الإصدار من: ' + missing.map(([name]) => name).join(', '))
  process.exit(1)
}

const unique = [...new Set(sources.map(([, value]) => value))]
if (unique.length > 1) {
  console.error('رقم الإصدار غير متطابق:')
  for (const [name, value] of sources) console.error(`  ${value}  ${name}`)
  process.exit(1)
}

console.log(`رقم الإصدار متطابق في ${sources.length} مواضع: ${unique[0]}`)
