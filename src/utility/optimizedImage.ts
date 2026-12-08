import { normalize, relative, resolve, sep } from 'path'
import optimizedImageMeta from '../generated/optimizedImageMeta.json'
import {
    OPTIMIZED_ROOT,
    buildProgressiveImageHtml,
    escapeHtmlAttribute,
    getOptimizedDerivativeUrls,
    isAllowedRasterExtension,
    normalizeSiteImagePath,
    optimizedOutputDirectoryForSource,
    type OptimizedDerivativeUrls,
    type ProgressiveImageHtmlOptions,
} from './optimizedImageUrls'

export {
    OPTIMIZED_ROOT,
    buildProgressiveImageHtml,
    escapeHtmlAttribute,
    getOptimizedDerivativeUrls,
    isAllowedRasterExtension,
    normalizeSiteImagePath,
    optimizedOutputDirectoryForSource,
}
export type { OptimizedDerivativeUrls, ProgressiveImageHtmlOptions }

export const MAX_DISPLAY_LONG_EDGE = 1600
export const MAX_DISPLAY_WEBP_BYTES = 200 * 1024
export const MAX_DISPLAY_JPEG_BYTES = 250 * 1024
export const MAX_LOSSY_BYTES_PER_PIXEL = 0.5
export const MAX_BLUR_BYTES = 5 * 1024
export const BLUR_LONG_EDGE = 32

export type ImageKind = 'photo' | 'logo' | 'qr'

/**
 * Resolves a site path to an absolute file under `publicRoot`.
 * Returns null when the path would escape the public root.
 */
export function resolvePublicFilePath(
    sitePath: string,
    publicRoot: string
): string | null {
    const normalized = normalizeSiteImagePath(sitePath)
    if (!normalized) {
        return null
    }
    const publicResolved = resolve(publicRoot)
    const candidate = resolve(publicResolved, `.${normalized}`)
    const rel = relative(publicResolved, candidate)
    if (
        rel.startsWith('..') ||
        rel.includes(`..${sep}`) ||
        normalize(rel).startsWith('..')
    ) {
        return null
    }
    if (
        !candidate.startsWith(publicResolved + sep) &&
        candidate !== publicResolved
    ) {
        return null
    }
    return candidate
}

/**
 * Absolute filesystem directory for derivatives of a source site path.
 */
export function optimizedOutputFsDirectory(
    sitePath: string,
    publicRoot: string
): string {
    const urls = getOptimizedDerivativeUrls(sitePath)
    const dirUrl = urls.blurSrc.replace(/\/blur\.webp$/, '')
    const fsPath = resolvePublicFilePath(dirUrl, publicRoot)
    if (!fsPath) {
        throw new Error(`Could not resolve optimized directory for ${sitePath}`)
    }
    return fsPath
}

export function classifyImageKind(sitePath: string): ImageKind {
    const path = normalizeSiteImagePath(sitePath)?.toLowerCase() ?? ''
    if (
        path.includes('qr_code') ||
        path.includes('qr-code') ||
        /\/qr[^/]*\./i.test(path)
    ) {
        return 'qr'
    }
    if (path.includes('/logos/') || path.includes('/socials/')) {
        return 'logo'
    }
    if (/(^|\/)[^/]*logo[^/]*\.(png|jpe?g|gif|webp)$/i.test(path)) {
        return 'logo'
    }
    return 'photo'
}

export function longEdgeWithinLimit(width: number, height: number): boolean {
    return Math.max(width, height) <= MAX_DISPLAY_LONG_EDGE
}

export function bytesPerPixel(
    bytes: number,
    width: number,
    height: number
): number {
    const pixels = width * height
    if (pixels <= 0) {
        return Number.POSITIVE_INFINITY
    }
    return bytes / pixels
}

export function isWithinDisplayByteBudget(input: {
    format: 'webp' | 'jpeg'
    bytes: number
    width: number
    height: number
    kind?: ImageKind
}): boolean {
    const { format, bytes, width, height, kind = 'photo' } = input
    if (kind === 'logo' || kind === 'qr') {
        return bytes <= 500 * 1024
    }
    const maxBytes =
        format === 'webp' ? MAX_DISPLAY_WEBP_BYTES : MAX_DISPLAY_JPEG_BYTES
    if (bytes > maxBytes) {
        return false
    }
    const bpp = bytesPerPixel(bytes, width, height)
    const allowed = MAX_LOSSY_BYTES_PER_PIXEL * width * height + 1024
    return bytes <= allowed && bpp <= MAX_LOSSY_BYTES_PER_PIXEL + 0.001
}

export function isBlurWithinBudget(bytes: number): boolean {
    return bytes <= MAX_BLUR_BYTES
}

/**
 * After a display encode misses budget at the current long edge, whether the
 * generator should shrink and retry. The first encode must always run
 * regardless of long edge (small sources are often already under 640 px).
 */
export function canRetryDisplayWithSmallerLongEdge(
    kind: ImageKind,
    longEdge: number,
    minLongEdge = 640
): boolean {
    return kind === 'photo' && longEdge >= minLongEdge
}

export type OptimizedImageMetaEntry = {
    width: number
    height: number
}

/**
 * Looks up build-generated display dimensions without touching the filesystem.
 * Runtime `fs` checks under `public/` pull the whole tree into the Netlify SSR
 * function bundle.
 */
export function lookupOptimizedImageMeta(
    sitePath: string
): OptimizedImageMetaEntry | undefined {
    const key = normalizeSiteImagePath(sitePath)
    if (!key) {
        return undefined
    }
    const entry = (
        optimizedImageMeta as Record<string, OptimizedImageMetaEntry>
    )[key]
    if (
        !entry ||
        typeof entry.width !== 'number' ||
        typeof entry.height !== 'number'
    ) {
        return undefined
    }
    return entry
}

/**
 * Whether a public-relative filesystem path should be skipped as a generator source.
 */
export function shouldSkipSourceRelativePath(
    relativePosixPath: string
): boolean {
    const rel = relativePosixPath.replace(/\\/g, '/')
    if (rel.startsWith('_opt/') || rel.includes('/_opt/')) {
        return true
    }
    if (!isAllowedRasterExtension(`/${rel}`)) {
        return true
    }
    if (/-thumbnail\./i.test(rel)) {
        return true
    }
    return false
}
