import type { Root, Element } from 'hast'
import { visit } from 'unist-util-visit'
import { classifyImageKind } from './optimizedImage'
import {
    getOptimizedDerivativeUrls,
    isAllowedRasterExtension,
    normalizeSiteImagePath,
} from './optimizedImageUrls'

/**
 * Rewrites site-path raster <img> tags in markdown HTML into progressive markup.
 */
export function rehypeProgressiveImages() {
    return (tree: Root) => {
        visit(tree, 'element', (node, index, parent) => {
            if (
                node.tagName !== 'img' ||
                !parent ||
                typeof index !== 'number'
            ) {
                return
            }
            const src = String(node.properties?.src ?? '')
            const sitePath = normalizeSiteImagePath(src)
            if (!sitePath || !isAllowedRasterExtension(sitePath)) {
                return
            }
            const kind = classifyImageKind(sitePath)
            if (kind === 'logo' || kind === 'qr') {
                return
            }
            const urls = getOptimizedDerivativeUrls(sitePath)
            const alt = String(node.properties?.alt ?? '')
            const title = node.properties?.title
            const style = node.properties?.style
            const width = node.properties?.width
            const height = node.properties?.height
            const className = node.properties?.className

            const blurImg: Element = {
                type: 'element',
                tagName: 'img',
                properties: {
                    className: ['progressive-image__blur'],
                    src: urls.blurSrc,
                    alt: '',
                    ariaHidden: 'true',
                    ...(width ? { width } : {}),
                    ...(height ? { height } : {}),
                    decoding: 'async',
                },
                children: [],
            }

            const fullImg: Element = {
                type: 'element',
                tagName: 'img',
                properties: {
                    className: ['progressive-image__full'],
                    src: urls.jpegSrc,
                    alt,
                    ...(title ? { title } : {}),
                    ...(width ? { width } : {}),
                    ...(height ? { height } : {}),
                    loading: 'lazy',
                    decoding: 'async',
                    onclick: undefined,
                },
                children: [],
            }
            // Mark loaded via class when possible; Astro pages also run a small script.
            fullImg.properties = {
                ...fullImg.properties,
                'data-progressive-full': 'true',
            }

            const picture: Element = {
                type: 'element',
                tagName: 'picture',
                properties: {},
                children: [
                    {
                        type: 'element',
                        tagName: 'source',
                        properties: {
                            type: 'image/webp',
                            srcSet: urls.webpSrc,
                        },
                        children: [],
                    },
                    {
                        type: 'element',
                        tagName: 'source',
                        properties: {
                            type: 'image/jpeg',
                            srcSet: urls.jpegSrc,
                        },
                        children: [],
                    },
                    fullImg,
                ],
            }

            const wrapper: Element = {
                type: 'element',
                tagName: 'span',
                properties: {
                    className: [
                        'progressive-image',
                        ...(Array.isArray(className)
                            ? className.map(String)
                            : className
                              ? [String(className)]
                              : []),
                    ],
                    ...(style ? { style } : {}),
                },
                children: [blurImg, picture],
            }

            parent.children[index] = wrapper
        })
    }
}
