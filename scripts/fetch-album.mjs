#!/usr/bin/env node

/**
 * 从腾讯 COS 自动拉取图片列表，生成 data/album.ts
 *
 * 使用方式：
 *   1. 配置环境变量（或复制为 .env 文件）
 *      export COS_SECRET_ID=xxx
 *      export COS_SECRET_KEY=xxx
 *      export COS_BUCKET=xxx
 *      export COS_REGION=ap-guangzhou
 *      export COS_PREFIX=album/   # 可选，指定文件夹路径
 *
 *   2. 运行脚本
 *      node scripts/fetch-album.mjs
 *
 *   3. 脚本会生成 data/album.ts，并在 data/album-titles.ts 补上新增图片的路径
 */

// ── 读取 .env 文件（如果有） ──

import { readFileSync, existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const envPath = resolve(__dirname, '..', '.env')

if (existsSync(envPath)) {
    const envContent = readFileSync(envPath, 'utf-8')
    for (const line of envContent.split('\n')) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith('#')) continue
        const eqIdx = trimmed.indexOf('=')
        if (eqIdx === -1) continue
        const key = trimmed.slice(0, eqIdx).trim()
        const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
        if (!process.env[key]) {
            process.env[key] = val
        }
    }
}

// 使用动态 import 让未安装 SDK 时不报错
let COS
try {
    COS = (await import('cos-nodejs-sdk-v5')).default
} catch {
    console.warn('[album] 未安装 cos-nodejs-sdk-v5，跳过拉取（不影响构建）')
    process.exit(0)
}

// ── 读取配置 ──

const CONFIG = {
    secretId: process.env.COS_SECRET_ID || process.env.COS_SECRETID,
    secretKey: process.env.COS_SECRET_KEY || process.env.COS_SECRETKEY,
    bucket: process.env.COS_BUCKET,
    region: process.env.COS_REGION || 'ap-guangzhou',
    prefix: process.env.COS_PREFIX || '',
    // 支持的图片格式
    extensions: new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.heic', '.heif']),
}

// 校验必填字段
const missing = ['secretId', 'secretKey', 'bucket'].filter((k) => !CONFIG[k])
if (missing.length > 0) {
    console.warn(`[album] 缺少环境变量 ${missing.join(', ')}，跳过拉取（不影响构建）`)
    console.warn('如需从 COS 同步图片，请设置 COS_SECRET_ID, COS_SECRET_KEY, COS_BUCKET')
    process.exit(0)
}

// ── 获取图片列表 ──

const cos = new COS({
    SecretId: CONFIG.secretId,
    SecretKey: CONFIG.secretKey,
})

async function listAllObjects(prefix, marker) {
    const params = { Bucket: CONFIG.bucket, Region: CONFIG.region, Prefix: prefix }
    if (marker) params.Marker = marker

    return new Promise((resolve, reject) => {
        cos.getBucket(params, (err, data) => {
            if (err) return reject(err)
            resolve(data)
        })
    })
}

console.log(`[album] 正在拉取 cos://${CONFIG.bucket}/${CONFIG.prefix} ...`)

let allObjects = []
let isTruncated = true
let marker

while (isTruncated) {
    const data = await listAllObjects(CONFIG.prefix, marker)
    const contents = data.Contents || []
    allObjects = allObjects.concat(contents)
    isTruncated = data.IsTruncated === 'true' || data.IsTruncated === true
    marker = data.NextMarker || contents[contents.length - 1]?.Key
}

// ── 过滤图片 ──

const imageObjects = allObjects
    .filter((obj) => {
        const ext = obj.Key?.toLowerCase().slice(obj.Key.lastIndexOf('.'))
        return ext && CONFIG.extensions.has(ext)
    })
    // 按最后修改时间降序（最新的在前）
    .sort((a, b) => new Date(b.LastModified || 0).getTime() - new Date(a.LastModified || 0).getTime())

if (imageObjects.length === 0) {
    console.log(`[album] 在 cos://${CONFIG.bucket}/${CONFIG.prefix} 下未找到图片`)
    process.exit(0)
}

const albumPath = resolve(__dirname, '..', 'data', 'album.ts')
const previewDir = resolve(__dirname, '..', 'static', 'album-previews')
const baseUrl = `https://${CONFIG.bucket}.cos.${CONFIG.region}.myqcloud.com`
const cached = new Map()

// Generated entries are JSON. Older manifests still work and get dimensions on refresh.
if (existsSync(albumPath)) {
    for (const line of readFileSync(albumPath, 'utf-8').split('\n')) {
        const entry = line.trim().replace(/,$/, '')
        if (!entry.startsWith('{"src":')) continue
        const photo = JSON.parse(entry)
        if (photo.width > 0 && photo.height > 0) cached.set(photo.src, photo)
    }
}

async function getDimensions(src) {
    // Inspect a tiny, auto-oriented derivative so EXIF rotation matches the card.
    const rule = 'imageMogr2/auto-orient/thumbnail/192x192/format/webp%7CimageInfo'
    const response = await fetch(`${src}?${rule}`, { signal: AbortSignal.timeout(12000) })
    if (response.status === 400 && (await response.text()).includes('<Code>ImageTooLarge</Code>')) {
        return null
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const info = await response.json()
    const width = Number(info.width)
    const height = Number(info.height)
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
        throw new Error('无效的图片尺寸')
    }
    return { width, height }
}

async function createLocalPreview(src, etag) {
    const id = createHash('sha256').update(`${src}:${etag}`).digest('hex').slice(0, 20)
    const filename = `${id}.webp`
    const response = await fetch(src, { signal: AbortSignal.timeout(90000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    await mkdir(previewDir, { recursive: true })
    const { width, height } = await sharp(Buffer.from(await response.arrayBuffer()))
        .rotate()
        .resize({ width: 800, height: 1600, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 76 })
        .toFile(resolve(previewDir, filename))
    return { width, height, preview: `/album-previews/${filename}` }
}

async function syncTitlePaths(imageKeys) {
    const ts = (await import('typescript')).default
    const titlesPath = resolve(__dirname, '..', 'data', 'album-titles.ts')
    const content = readFileSync(titlesPath, 'utf-8')
    const source = ts.createSourceFile(titlesPath, content, ts.ScriptTarget.Latest, true)
    const declaration = source.statements
        .filter(ts.isVariableStatement)
        .flatMap(statement => Array.from(statement.declarationList.declarations))
        .find(item => ts.isIdentifier(item.name) && item.name.text === 'albumTitles')
    const titles = declaration?.initializer

    if (source.parseDiagnostics.length || !titles || !ts.isObjectLiteralExpression(titles)) {
        throw new Error('[album] 请检查 data/album-titles.ts 中 albumTitles 的对象写法')
    }

    const existing = new Set()
    for (const { name } of titles.properties) {
        if (!name) continue
        const key = ts.isComputedPropertyName(name) ? name.expression : name
        if (ts.isStringLiteralLike(key) || ts.isIdentifier(key) && !ts.isComputedPropertyName(name)) {
            existing.add(key.text)
        }
    }

    const printer = ts.createPrinter()
    const added = []
    for (const key of imageKeys) {
        if (existing.has(key)) continue
        existing.add(key)
        const literal = ts.factory.createStringLiteral(key, true)
        ts.setEmitFlags(literal, ts.EmitFlags.NoAsciiEscaping)
        added.push(`    ${printer.printNode(ts.EmitHint.Expression, literal, source)}: '',`)
    }

    if (added.length === 0) return
    const insertAt = titles.getStart(source) + 1
    const newline = content.includes('\r\n') ? '\r\n' : '\n'
    const updated = content.slice(0, insertAt) + newline + added.join(newline) + content.slice(insertAt)
    await writeFile(titlesPath, updated, 'utf-8')
    console.log(`[album] 已补充 ${added.length} 条标题路径至 data/album-titles.ts`)
}

console.log(`[album] 找到 ${imageObjects.length} 张图片，正在同步宽高比例...`)
const photos = new Array(imageObjects.length)
let nextIndex = 0
let missingDimensions = 0

async function syncPhotos() {
    while (nextIndex < imageObjects.length) {
        const index = nextIndex++
        const { Key, ETag } = imageObjects[index]
        const src = `${baseUrl}/${Key.split('/').map(encodeURIComponent).join('/')}`
        const title = Key
            .replace(CONFIG.prefix, '')
            .replace(/\.[^.]+$/, '')
            .replace(/[-_]/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase())
        const previous = cached.get(src)
        const cachedPreviewExists = !previous?.preview
            || existsSync(resolve(previewDir, previous.preview.split('/').at(-1)))
        let metadata
        let synced = false
        try {
            if (ETag && previous?.etag === ETag && cachedPreviewExists) {
                const { width, height, preview } = previous
                metadata = { width, height, preview }
            } else {
                metadata = await getDimensions(src) ?? await createLocalPreview(src, ETag)
            }
            synced = true
        } catch {
            missingDimensions++
            if (previous && cachedPreviewExists) {
                const { width, height, preview } = previous
                metadata = { width, height, preview }
            }
        }
        photos[index] = { src, title, ...metadata, etag: synced ? ETag : undefined }
    }
}

await Promise.all(Array.from({ length: Math.min(12, photos.length) }, syncPhotos))

if (missingDimensions > 0) {
    console.warn(`[album] ${missingDimensions} 张图片暂时无法读取宽高比例，将在下次同步时重试`)
}

const content = `// ⚠️ 此文件由 scripts/fetch-album.mjs 自动生成，请勿手动修改
// 运行 \`npm run album\` 重新拉取 COS 图片列表和宽高比例

import type { AlbumPhoto } from '../src/pages/album/_types'

const photos: AlbumPhoto[] = [
${photos.map(photo => `    ${JSON.stringify(photo)},`).join('\n')}
]

export default photos
`

await syncTitlePaths(imageObjects.map(image => image.Key))
await writeFile(albumPath, content, 'utf-8')
console.log(`[album] ✅ data/album.ts 已生成 (${photos.length} 张图片)`)
