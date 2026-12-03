/**
 * Browser-safe optimized image URL and HTML helpers (no Node builtins).
 */

export const OPTIMIZED_ROOT = '/_opt'

export type OptimizedDerivativeUrls = {
    blurSrc: string
    webpSrc: string
    jpegSrc: string
    metaSrc: string
}

export type ProgressiveImageHtmlOptions = {
    alt: string
    blurSrc: string
    webpSrc: string
    jpegSrc: string
    width?: number
    height?: number
    className?: string
    loading?: 'lazy' | 'eager'
    fetchPriority?: 'high' | 'low' | 'auto'
}

export function normalizeSiteImagePath(src: string): string | null {
    const trimmed = src?.trim()
    if (!trimmed) {
        return null
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
        return null
    }
    const withoutQuery = trimmed.split(/[?#]/)[0] ?? trimmed
    if (!withoutQuery) {
        return null
    }
    return withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`
}

export function optimizedOutputDirectoryForSource(sitePath: string): string {
    const normalized = normalizeSiteImagePath(sitePath)
    if (!normalized) {
        throw new Error(`Invalid site path: ${sitePath}`)
    }
    const withoutExt = normalized.replace(/\.[^/.]+$/, '')
    return `${OPTIMIZED_ROOT}${withoutExt}`
}

export function getOptimizedDerivativeUrls(
    sitePath: string
): OptimizedDerivativeUrls {
    const dir = optimizedOutputDirectoryForSource(sitePath)
    return {
        blurSrc: `${dir}/blur.webp`,
        webpSrc: `${dir}/display.webp`,
        jpegSrc: `${dir}/display.jpg`,
        metaSrc: `${dir}/meta.json`,
    }
}

export function escapeHtmlAttribute(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
}

export function buildProgressiveImageHtml(
    options: ProgressiveImageHtmlOptions
): string {
    const {
        alt,
        blurSrc,
        webpSrc,
        jpegSrc,
        width,
        height,
        className,
        loading = 'lazy',
        fetchPriority,
    } = options
    const classAttr = className
        ? ` class="${escapeHtmlAttribute(className)}"`
        : ''
    const sizeAttrs =
        width && height ? ` width="${width}" height="${height}"` : ''
    const fetchAttr = fetchPriority
        ? ` fetchpriority="${escapeHtmlAttribute(fetchPriority)}"`
        : ''
    return (
        `<span class="progressive-image"${classAttr} style="display:inline-block;position:relative;max-width:100%;">` +
        `<img class="progressive-image__blur" src="${escapeHtmlAttribute(blurSrc)}" alt="" aria-hidden="true"${sizeAttrs} decoding="async" />` +
        `<picture>` +
        `<source type="image/webp" srcset="${escapeHtmlAttribute(webpSrc)}" />` +
        `<source type="image/jpeg" srcset="${escapeHtmlAttribute(jpegSrc)}" />` +
        `<img class="progressive-image__full" src="${escapeHtmlAttribute(jpegSrc)}" alt="${escapeHtmlAttribute(alt)}"${sizeAttrs} loading="${loading}" decoding="async"${fetchAttr} data-progressive-full="true" />` +
        `</picture>` +
        `</span>`
    )
}

export function isAllowedRasterExtension(sitePath: string): boolean {
    const match = sitePath.toLowerCase().match(/(\.[a-z0-9]+)$/)
    const ext = match?.[1] ?? ''
    return ext === '.jpg' || ext === '.jpeg' || ext === '.png' || ext === '.gif'
}
