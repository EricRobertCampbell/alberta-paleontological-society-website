import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import lint from '@commitlint/lint'
import load from '@commitlint/load'

const repoRoot = dirname(fileURLToPath(import.meta.url))

describe('commitlint content type', () => {
    it('accepts content commits and rejects unknown types', async () => {
        const opts = await load({}, { cwd: repoRoot, file: '.commitlintrc' })

        const content = await lint(
            'content: add october field trip',
            opts.rules,
            opts
        )
        const contentScoped = await lint(
            'content(events): add october field trip',
            opts.rules,
            opts
        )
        const fix = await lint(
            'fix: update october meeting interstitial',
            opts.rules,
            opts
        )
        const feat = await lint('feat: add symposium page', opts.rules, opts)
        const unknown = await lint(
            'contnt: add october field trip',
            opts.rules,
            opts
        )

        expect(content.valid).toBe(true)
        expect(contentScoped.valid).toBe(true)
        expect(fix.valid).toBe(true)
        expect(feat.valid).toBe(true)
        expect(unknown.valid).toBe(false)
        expect(unknown.errors.some((error) => error.name === 'type-enum')).toBe(
            true
        )
    })
})

describe('release-please content type', () => {
    it('lists content in changelog-sections so it opens a patch release', () => {
        const config = JSON.parse(
            readFileSync(join(repoRoot, 'release-please-config.json'), 'utf8')
        ) as {
            packages: {
                '.': {
                    'changelog-sections': Array<{
                        type: string
                        section: string
                    }>
                }
            }
        }

        const sections = config.packages['.']['changelog-sections']
        const contentSection = sections.find(
            (section) => section.type === 'content'
        )
        const fixSection = sections.find((section) => section.type === 'fix')
        const featSection = sections.find((section) => section.type === 'feat')

        // release-please has no separate bump field for custom types; listing
        // content beside fix (and not as feat) is the explicit patch setting.
        expect(contentSection).toEqual({
            type: 'content',
            section: 'Content',
        })
        expect(fixSection).toEqual({
            type: 'fix',
            section: 'Bug Fixes',
        })
        expect(featSection).toEqual({
            type: 'feat',
            section: 'Features',
        })
    })
})
