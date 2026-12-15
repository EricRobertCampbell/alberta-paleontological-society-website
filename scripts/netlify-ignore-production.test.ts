import { describe, expect, it } from 'vitest'
import {
    isAllowListedPath,
    isGitObjectName,
    shouldSkipProductionBuild,
} from './netlify-ignore-production.mjs'

describe('isGitObjectName', () => {
    it('accepts typical Netlify commit SHAs', () => {
        expect(isGitObjectName('abc1234')).toBe(true)
        expect(
            isGitObjectName('521d763b9ea912c9134e7b0a6096127c66e624a9')
        ).toBe(true)
    })

    it('rejects shell metacharacters and empty values', () => {
        expect(isGitObjectName('')).toBe(false)
        expect(isGitObjectName('abc; rm -rf /')).toBe(false)
        expect(isGitObjectName('abc1234 $(touch x)')).toBe(false)
        expect(isGitObjectName('HEAD~1')).toBe(false)
    })
})

describe('isAllowListedPath', () => {
    it('allows docs and tooling prefixes', () => {
        expect(isAllowListedPath('.ai/requirements/321.md')).toBe(true)
        expect(isAllowListedPath('.agents/skills/foo/SKILL.md')).toBe(true)
        expect(isAllowListedPath('.cursor/rules/x.mdc')).toBe(true)
        expect(
            isAllowListedPath('readme/architecture/netlify-deploys.md')
        ).toBe(true)
        expect(isAllowListedPath('.github/workflows/testAndLint.yml')).toBe(
            true
        )
    })

    it('allows exact root meta files and simple patterns', () => {
        expect(isAllowListedPath('README.md')).toBe(true)
        expect(isAllowListedPath('LICENSE')).toBe(true)
        expect(isAllowListedPath('LICENSE.md')).toBe(true)
        expect(isAllowListedPath('.gitignore')).toBe(true)
        expect(isAllowListedPath('.prettierignore')).toBe(true)
        expect(isAllowListedPath('.prettierrc')).toBe(true)
        expect(isAllowListedPath('.prettierrc.json')).toBe(true)
        expect(isAllowListedPath('.commitlintrc')).toBe(true)
        expect(isAllowListedPath('.commitlintrc.test.ts')).toBe(true)
        expect(isAllowListedPath('.nvmrc')).toBe(true)
    })

    it('rejects site and build paths', () => {
        expect(isAllowListedPath('src/pages/index.astro')).toBe(false)
        expect(isAllowListedPath('public/_opt/foo.webp')).toBe(false)
        expect(isAllowListedPath('package.json')).toBe(false)
        expect(isAllowListedPath('netlify.toml')).toBe(false)
        expect(isAllowListedPath('scripts/generate-optimized-images.ts')).toBe(
            false
        )
        expect(isAllowListedPath('CHANGELOG.md')).toBe(false)
    })
})

describe('shouldSkipProductionBuild', () => {
    it('skips exact formatting sync subjects', () => {
        expect(
            shouldSkipProductionBuild({
                subject: 'chore: sync formatting and optimized images',
                changedPaths: ['src/components/Foo.astro'],
                cachedRef: 'abc',
                commitRef: 'def',
            })
        ).toBe(true)
        expect(
            shouldSkipProductionBuild({
                subject: 'chore: formatted with prettier',
                changedPaths: ['public/_opt/x.webp'],
                cachedRef: 'abc',
                commitRef: 'def',
            })
        ).toBe(true)
    })

    it('skips when every changed path is allow-listed', () => {
        expect(
            shouldSkipProductionBuild({
                subject: 'docs: add netlify deploy note',
                changedPaths: [
                    '.ai/plans/321-netlify-build-credits/plan.md',
                    'readme/architecture/netlify-deploys.md',
                    'README.md',
                ],
                cachedRef: 'abc',
                commitRef: 'def',
            })
        ).toBe(true)
    })

    it('builds when any path is not allow-listed', () => {
        expect(
            shouldSkipProductionBuild({
                subject: 'docs: tweak readme and home',
                changedPaths: [
                    'readme/architecture/x.md',
                    'src/pages/index.astro',
                ],
                cachedRef: 'abc',
                commitRef: 'def',
            })
        ).toBe(false)
    })

    it('builds for normal feature subjects with site paths', () => {
        expect(
            shouldSkipProductionBuild({
                subject: 'feat: add calendar icons',
                changedPaths: ['src/components/Calendar.astro'],
                cachedRef: 'abc',
                commitRef: 'def',
            })
        ).toBe(false)
    })

    it('builds (fail open) when git refs are missing', () => {
        expect(
            shouldSkipProductionBuild({
                subject: 'chore: sync formatting and optimized images',
                changedPaths: [],
                cachedRef: '',
                commitRef: 'def',
            })
        ).toBe(false)
        expect(
            shouldSkipProductionBuild({
                subject: 'docs: only',
                changedPaths: ['.ai/x.md'],
                cachedRef: 'abc',
                commitRef: undefined,
            })
        ).toBe(false)
    })

    it('does not treat a similar but non-exact subject as formatting skip', () => {
        expect(
            shouldSkipProductionBuild({
                subject: 'chore: sync formatting and optimized images please',
                changedPaths: ['src/x.ts'],
                cachedRef: 'abc',
                commitRef: 'def',
            })
        ).toBe(false)
    })
})
