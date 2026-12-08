import { describe, expect, it } from 'vitest'
import {
    bytesPerPixel,
    buildProgressiveImageHtml,
    canRetryDisplayWithSmallerLongEdge,
    classifyImageKind,
    escapeHtmlAttribute,
    getOptimizedDerivativeUrls,
    isAllowedRasterExtension,
    isWithinDisplayByteBudget,
    longEdgeWithinLimit,
    lookupOptimizedImageMeta,
    normalizeSiteImagePath,
    OPTIMIZED_ROOT,
    MAX_BLUR_BYTES,
    MAX_DISPLAY_JPEG_BYTES,
    MAX_DISPLAY_LONG_EDGE,
    MAX_DISPLAY_WEBP_BYTES,
    MAX_LOSSY_BYTES_PER_PIXEL,
    optimizedOutputDirectoryForSource,
    resolvePublicFilePath,
} from './optimizedImage'

describe('normalizeSiteImagePath', () => {
    it('adds a leading slash to relative paths', () => {
        expect(normalizeSiteImagePath('guidetofossilssmall.jpg')).toBe(
            '/guidetofossilssmall.jpg'
        )
    })

    it('strips query and hash', () => {
        expect(normalizeSiteImagePath('/assets/foo.jpg?v=1#x')).toBe(
            '/assets/foo.jpg'
        )
    })

    it('rejects empty and non-string values', () => {
        expect(normalizeSiteImagePath('')).toBeNull()
        expect(normalizeSiteImagePath('   ')).toBeNull()
    })

    it('rejects absolute external URLs', () => {
        expect(normalizeSiteImagePath('https://example.com/a.jpg')).toBeNull()
    })
})

describe('resolvePublicFilePath', () => {
    it('resolves a site path under the public root', () => {
        expect(
            resolvePublicFilePath('/assets/warner_1.jpg', '/repo/public')
        ).toBe('/repo/public/assets/warner_1.jpg')
    })

    it('rejects path traversal', () => {
        expect(
            resolvePublicFilePath('/../secret.jpg', '/repo/public')
        ).toBeNull()
        expect(
            resolvePublicFilePath('/assets/../../etc/passwd', '/repo/public')
        ).toBeNull()
    })
})

describe('optimizedOutputDirectoryForSource', () => {
    it('mirrors the source path under _opt without the extension', () => {
        expect(optimizedOutputDirectoryForSource('/assets/warner_1.jpg')).toBe(
            `${OPTIMIZED_ROOT}/assets/warner_1`
        )
    })
})

describe('getOptimizedDerivativeUrls', () => {
    it('returns blur and display URLs for a normalized source', () => {
        expect(getOptimizedDerivativeUrls('/events/2026/poster.png')).toEqual({
            blurSrc: `${OPTIMIZED_ROOT}/events/2026/poster/blur.webp`,
            webpSrc: `${OPTIMIZED_ROOT}/events/2026/poster/display.webp`,
            jpegSrc: `${OPTIMIZED_ROOT}/events/2026/poster/display.jpg`,
            metaSrc: `${OPTIMIZED_ROOT}/events/2026/poster/meta.json`,
        })
    })
})

describe('bounds helpers', () => {
    it('accepts long edges at or under the limit and rejects above', () => {
        expect(longEdgeWithinLimit(1600, 900)).toBe(true)
        expect(longEdgeWithinLimit(900, 1600)).toBe(true)
        expect(longEdgeWithinLimit(MAX_DISPLAY_LONG_EDGE + 1, 10)).toBe(false)
    })

    it('computes bytes per pixel', () => {
        expect(bytesPerPixel(1_000_000, 1000, 1000)).toBe(1)
        expect(bytesPerPixel(500_000, 1000, 1000)).toBe(0.5)
    })

    it('enforces the lossy density and file-size budgets', () => {
        expect(
            isWithinDisplayByteBudget({
                format: 'webp',
                bytes: MAX_DISPLAY_WEBP_BYTES,
                width: 1600,
                height: 900,
            })
        ).toBe(true)
        expect(
            isWithinDisplayByteBudget({
                format: 'webp',
                bytes: MAX_DISPLAY_WEBP_BYTES + 1,
                width: 1600,
                height: 900,
            })
        ).toBe(false)
        expect(
            isWithinDisplayByteBudget({
                format: 'jpeg',
                bytes: MAX_DISPLAY_JPEG_BYTES,
                width: 1600,
                height: 900,
            })
        ).toBe(true)
        expect(
            bytesPerPixel(MAX_LOSSY_BYTES_PER_PIXEL * 100 * 100, 100, 100)
        ).toBeLessThanOrEqual(MAX_LOSSY_BYTES_PER_PIXEL)
    })

    it('exposes the blur byte ceiling', () => {
        expect(MAX_BLUR_BYTES).toBe(5 * 1024)
    })

    it('retries display downscale only for photos still at or above 640 px', () => {
        expect(canRetryDisplayWithSmallerLongEdge('photo', 1600)).toBe(true)
        expect(canRetryDisplayWithSmallerLongEdge('photo', 640)).toBe(true)
        expect(canRetryDisplayWithSmallerLongEdge('photo', 639)).toBe(false)
        expect(canRetryDisplayWithSmallerLongEdge('logo', 1600)).toBe(false)
        expect(canRetryDisplayWithSmallerLongEdge('qr', 410)).toBe(false)
    })
})

describe('lookupOptimizedImageMeta', () => {
    it('returns undefined for unknown or invalid paths without throwing', () => {
        expect(lookupOptimizedImageMeta('')).toBeUndefined()
        expect(
            lookupOptimizedImageMeta('/definitely-not-a-generated-image.jpg')
        ).toBeUndefined()
    })
})

describe('classifyImageKind and extensions', () => {
    it('recognizes raster source extensions and rejects svg/webp sources', () => {
        expect(isAllowedRasterExtension('/a.jpg')).toBe(true)
        expect(isAllowedRasterExtension('/a.JPEG')).toBe(true)
        expect(isAllowedRasterExtension('/a.png')).toBe(true)
        expect(isAllowedRasterExtension('/a.gif')).toBe(true)
        expect(isAllowedRasterExtension('/a.webp')).toBe(false)
        expect(isAllowedRasterExtension('/a.svg')).toBe(false)
        expect(isAllowedRasterExtension('/a.pdf')).toBe(false)
    })

    it('classifies logos, qr codes, and photos', () => {
        expect(classifyImageKind('/logos/aps-logo.gif')).toBe('logo')
        expect(
            classifyImageKind('/logos/socials/Facebook_Logo_Primary.png')
        ).toBe('logo')
        expect(classifyImageKind('/interstitial/instagram_qr_code.png')).toBe(
            'qr'
        )
        expect(classifyImageKind('/fieldTrips/2026/1-ramTour.png')).toBe(
            'photo'
        )
    })
})

describe('buildProgressiveImageHtml', () => {
    it('escapes attribute values and includes blur then picture sources', () => {
        const html = buildProgressiveImageHtml({
            alt: 'A "quoted" fossil <script>',
            blurSrc: '/_opt/x/blur.webp',
            webpSrc: '/_opt/x/display.webp',
            jpegSrc: '/_opt/x/display.jpg',
            width: 800,
            height: 600,
            loading: 'lazy',
        })
        expect(html).toContain(
            'alt="A &quot;quoted&quot; fossil &lt;script&gt;"'
        )
        expect(html).toContain('aria-hidden="true"')
        expect(html).toContain('src="/_opt/x/blur.webp"')
        expect(html).toMatch(/progressive-image__blur[^>]*alt=""/)
        expect(html).toContain('type="image/webp"')
        expect(html).toContain('srcset="/_opt/x/display.webp"')
        expect(html).toContain('srcset="/_opt/x/display.jpg"')
        expect(html).toContain('loading="lazy"')
        expect(html).not.toContain('<script>')
    })

    it('merges an optional className onto the progressive wrapper', () => {
        const html = buildProgressiveImageHtml({
            alt: 'x',
            blurSrc: '/_opt/x/blur.webp',
            webpSrc: '/_opt/x/display.webp',
            jpegSrc: '/_opt/x/display.jpg',
            className: 'gallery-card__image',
        })
        expect(html).toContain('class="progressive-image gallery-card__image"')
        expect(html).not.toMatch(/class="progressive-image"\s+class=/)
    })

    it('adds sized class and aspect-ratio when width and height are known', () => {
        const html = buildProgressiveImageHtml({
            alt: 'x',
            blurSrc: '/_opt/x/blur.webp',
            webpSrc: '/_opt/x/display.webp',
            jpegSrc: '/_opt/x/display.jpg',
            width: 800,
            height: 600,
            className: 'gallery-card__image',
        })
        expect(html).toContain(
            'class="progressive-image progressive-image--sized gallery-card__image"'
        )
        expect(html).toContain(
            'style="--pi-w: 800; --pi-h: 600; aspect-ratio: 800 / 600"'
        )
    })
})

describe('escapeHtmlAttribute', () => {
    it('escapes &, <, >, quotes', () => {
        expect(escapeHtmlAttribute(`a&b<"'>`)).toBe(
            'a&amp;b&lt;&quot;&#39;&gt;'
        )
    })
})
