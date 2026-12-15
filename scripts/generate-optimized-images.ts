import { access, mkdir, readdir, readFile, stat, writeFile } from 'fs/promises'
import { constants } from 'fs'
import { join, relative } from 'path'
import sharp from 'sharp'
import {
    BLUR_LONG_EDGE,
    canRetryDisplayWithSmallerLongEdge,
    classifyImageKind,
    getOptimizedDerivativeUrls,
    isBlurWithinBudget,
    isWithinDisplayByteBudget,
    longEdgeWithinLimit,
    MAX_DISPLAY_LONG_EDGE,
    optimizedOutputFsDirectory,
    shouldSkipSourceRelativePath,
    type ImageKind,
} from '../src/utility/optimizedImage'

const PUBLIC_DIR = join(process.cwd(), 'public')
const META_MANIFEST_PATH = join(
    process.cwd(),
    'src/generated/optimizedImageMeta.json'
)
const FORCE = process.argv.includes('--force')

type MetaFile = {
    source: string
    width: number
    height: number
    blurBytes: number
    webpBytes: number
    jpegBytes: number
    kind: ImageKind
}

type ManifestEntry = { width: number; height: number }

async function fileExists(path: string): Promise<boolean> {
    try {
        await access(path, constants.F_OK)
        return true
    } catch {
        return false
    }
}

/**
 * Recursively lists raster source files under public/ as site paths.
 */
async function listSourceSitePaths(
    dir: string,
    base = PUBLIC_DIR
): Promise<string[]> {
    const entries = await readdir(dir)
    const out: string[] = []
    for (const entry of entries) {
        const full = join(dir, entry)
        const stats = await stat(full)
        const rel = relative(base, full).replace(/\\/g, '/')
        if (stats.isDirectory()) {
            if (rel === '_opt' || rel.startsWith('_opt/')) {
                continue
            }
            out.push(...(await listSourceSitePaths(full, base)))
            continue
        }
        if (!stats.isFile()) {
            continue
        }
        if (shouldSkipSourceRelativePath(rel)) {
            continue
        }
        out.push(`/${rel}`)
    }
    return out
}

async function needsGeneration(
    sitePath: string,
    sourcePath: string
): Promise<boolean> {
    if (FORCE) {
        return true
    }
    const urls = getOptimizedDerivativeUrls(sitePath)
    const dir = optimizedOutputFsDirectory(sitePath, PUBLIC_DIR)
    const blur = join(dir, 'blur.webp')
    const webp = join(dir, 'display.webp')
    const jpeg = join(dir, 'display.jpg')
    const meta = join(dir, 'meta.json')
    if (
        !(await fileExists(blur)) ||
        !(await fileExists(webp)) ||
        !(await fileExists(jpeg)) ||
        !(await fileExists(meta))
    ) {
        return true
    }
    const sourceStat = await stat(sourcePath)
    const metaStat = await stat(meta)
    return sourceStat.mtimeMs > metaStat.mtimeMs
}

async function encodeDisplayAtSize(
    pipeline: sharp.Sharp,
    format: 'webp' | 'jpeg',
    kind: ImageKind,
    width: number,
    height: number
): Promise<Buffer | null> {
    const startQuality = kind === 'qr' ? 90 : kind === 'logo' ? 85 : 80
    let quality = startQuality
    while (quality >= 35) {
        const buffer =
            format === 'webp'
                ? await pipeline.clone().webp({ quality, effort: 6 }).toBuffer()
                : await pipeline
                      .clone()
                      .jpeg({ quality, mozjpeg: true })
                      .toBuffer()
        if (
            isWithinDisplayByteBudget({
                format,
                bytes: buffer.byteLength,
                width,
                height,
                kind,
            })
        ) {
            return buffer
        }
        quality -= 5
    }
    return null
}

/**
 * Encodes a display derivative, shrinking the long edge when quality alone
 * cannot meet the photographic byte budget.
 */
async function encodeDisplayWithOptionalDownscale(
    sourceBuffer: Buffer,
    format: 'webp' | 'jpeg',
    kind: ImageKind,
    initialWidth: number,
    initialHeight: number
): Promise<{ buffer: Buffer; width: number; height: number }> {
    let longEdge = Math.max(initialWidth, initialHeight)
    let width = initialWidth
    let height = initialHeight
    let working = sourceBuffer

    for (;;) {
        const pipeline = sharp(working)
        const encoded = await encodeDisplayAtSize(
            pipeline,
            format,
            kind,
            width,
            height
        )
        if (encoded) {
            return { buffer: encoded, width, height }
        }
        if (!canRetryDisplayWithSmallerLongEdge(kind, longEdge)) {
            break
        }
        longEdge = Math.floor(longEdge * 0.85)
        const { data, info } = await sharp(sourceBuffer)
            .resize({
                width: longEdge,
                height: longEdge,
                fit: 'inside',
                withoutEnlargement: true,
            })
            .toBuffer({ resolveWithObject: true })
        working = data
        width = info.width ?? width
        height = info.height ?? height
    }

    throw new Error(
        `Could not meet display ${format} budget at ${width}x${height}`
    )
}

async function encodeBlur(oriented: sharp.Sharp): Promise<Buffer> {
    let edge = BLUR_LONG_EDGE
    let buffer = await oriented
        .clone()
        .resize({
            width: edge,
            height: edge,
            fit: 'inside',
            withoutEnlargement: true,
        })
        .blur(1.2)
        .webp({ quality: 40, effort: 4 })
        .toBuffer()
    while (buffer.byteLength > 5 * 1024 && edge > 12) {
        edge = Math.max(12, Math.floor(edge * 0.75))
        buffer = await oriented
            .clone()
            .resize({
                width: edge,
                height: edge,
                fit: 'inside',
                withoutEnlargement: true,
            })
            .blur(1.5)
            .webp({ quality: 30, effort: 4 })
            .toBuffer()
    }
    if (!isBlurWithinBudget(buffer.byteLength)) {
        throw new Error(`Blur stand-in too large: ${buffer.byteLength} bytes`)
    }
    return buffer
}

async function processSource(
    sitePath: string
): Promise<'generated' | 'skipped'> {
    const sourcePath = join(PUBLIC_DIR, sitePath.replace(/^\//, ''))
    if (!(await needsGeneration(sitePath, sourcePath))) {
        return 'skipped'
    }

    const kind = classifyImageKind(sitePath)
    const { data, info } = await sharp(sourcePath)
        .rotate()
        .toBuffer({ resolveWithObject: true })

    const sourceWidth = info.width ?? 0
    const sourceHeight = info.height ?? 0
    if (!sourceWidth || !sourceHeight) {
        throw new Error(`Could not read dimensions for ${sitePath}`)
    }

    const oriented = sharp(data)
    const sourceLongEdge = Math.max(sourceWidth, sourceHeight)
    const targetLongEdge =
        kind === 'logo' || kind === 'qr'
            ? sourceLongEdge
            : Math.min(MAX_DISPLAY_LONG_EDGE, sourceLongEdge)

    const { data: resizedBuffer, info: resizedInfo } = await oriented
        .clone()
        .resize({
            width: targetLongEdge,
            height: targetLongEdge,
            fit: 'inside',
            withoutEnlargement: true,
        })
        .toBuffer({ resolveWithObject: true })

    const width = resizedInfo.width ?? sourceWidth
    const height = resizedInfo.height ?? sourceHeight
    const resized = sharp(resizedBuffer)

    if (kind === 'photo' && !longEdgeWithinLimit(width, height)) {
        throw new Error(
            `Display long edge exceeds limit for ${sitePath}: ${width}x${height}`
        )
    }

    const blurBuffer = await encodeBlur(oriented)
    const webp = await encodeDisplayWithOptionalDownscale(
        resizedBuffer,
        'webp',
        kind,
        width,
        height
    )
    const jpeg = await encodeDisplayWithOptionalDownscale(
        resizedBuffer,
        'jpeg',
        kind,
        webp.width,
        webp.height
    )

    const outDir = optimizedOutputFsDirectory(sitePath, PUBLIC_DIR)
    await mkdir(outDir, { recursive: true })
    await writeFile(join(outDir, 'blur.webp'), blurBuffer)
    await writeFile(join(outDir, 'display.webp'), webp.buffer)
    await writeFile(join(outDir, 'display.jpg'), jpeg.buffer)

    const meta: MetaFile = {
        source: sitePath,
        width: webp.width,
        height: webp.height,
        blurBytes: blurBuffer.byteLength,
        webpBytes: webp.buffer.byteLength,
        jpegBytes: jpeg.buffer.byteLength,
        kind,
    }
    await writeFile(
        join(outDir, 'meta.json'),
        `${JSON.stringify(meta, null, 4)}\n`
    )

    console.log(
        `✓ ${sitePath} (${kind}) → ${webp.width}x${webp.height}; blur ${(blurBuffer.byteLength / 1024).toFixed(1)}KB webp ${(webp.buffer.byteLength / 1024).toFixed(0)}KB jpg ${(jpeg.buffer.byteLength / 1024).toFixed(0)}KB`
    )
    return 'generated'
}

async function main(): Promise<void> {
    console.log(`Scanning ${PUBLIC_DIR} for raster sources…\n`)
    const sources = await listSourceSitePaths(PUBLIC_DIR)
    let generated = 0
    let skipped = 0
    const failures: string[] = []

    for (const sitePath of sources) {
        try {
            const result = await processSource(sitePath)
            if (result === 'generated') {
                generated++
            } else {
                skipped++
            }
        } catch (error) {
            const message =
                error instanceof Error ? error.message : String(error)
            failures.push(`${sitePath}: ${message}`)
            console.error(`✗ ${sitePath}: ${message}`)
        }
    }

    await writeMetaManifest(sources)

    console.log(
        `\nDone. Generated ${generated}; skipped ${skipped}; failed ${failures.length}.`
    )
    if (failures.length > 0) {
        process.exit(1)
    }
}

main().catch((error) => {
    console.error(error)
    process.exit(1)
})

/**
 * Writes a compact path→dimensions map for ProgressiveImage (no runtime fs).
 */
async function writeMetaManifest(sources: string[]): Promise<void> {
    const manifest: Record<string, ManifestEntry> = {}
    for (const sitePath of sources) {
        const entry = await readPerSourceMeta(sitePath)
        if (entry) {
            manifest[sitePath] = entry
        }
    }
    await mkdir(join(process.cwd(), 'src/generated'), { recursive: true })
    await writeFile(
        META_MANIFEST_PATH,
        `${JSON.stringify(manifest, null, 4)}\n`
    )
    console.log(
        `Wrote ${Object.keys(manifest).length} entries to ${relative(process.cwd(), META_MANIFEST_PATH)}`
    )
}

async function readPerSourceMeta(
    sitePath: string
): Promise<ManifestEntry | null> {
    const metaPath = join(
        optimizedOutputFsDirectory(sitePath, PUBLIC_DIR),
        'meta.json'
    )
    if (!(await fileExists(metaPath))) {
        return null
    }
    try {
        const parsed = JSON.parse(await readFile(metaPath, 'utf8')) as MetaFile
        if (
            typeof parsed.width === 'number' &&
            typeof parsed.height === 'number'
        ) {
            return { width: parsed.width, height: parsed.height }
        }
    } catch {
        return null
    }
    return null
}
