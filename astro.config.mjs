import { defineConfig } from 'astro/config'

import netlify from '@astrojs/netlify'
import { unified } from '@astrojs/markdown-remark'
import { rehypeProgressiveImages } from './src/utility/rehypeProgressiveImages.ts'

// https://astro.build/config
export default defineConfig({
    output: 'server',
    adapter: netlify({
        // ProgressiveImage must not fs-read public/; keep public out of the SSR zip.
        excludeFiles: ['public/**'],
    }),
    markdown: {
        // Astro 7 defaults to Sätteri, which does not run Unified rehype plugins.
        // Use Unified so content HTML <img> tags can be rewritten progressively.
        processor: unified({
            rehypePlugins: [rehypeProgressiveImages],
        }),
    },
})
