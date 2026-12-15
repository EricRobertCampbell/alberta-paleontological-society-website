import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

// Astro scopes a component's <style> to the elements that component renders.
// A class handed to <ProgressiveImage> lands on an element rendered by that
// child, so a scoped selector for it never matches.

const COMPONENTS_DIR = join(__dirname)

describe('classes passed to ProgressiveImage', () => {
    const files = listAstroFiles(COMPONENTS_DIR)
    const usages = files.flatMap((file) =>
        findProgressiveImageClasses(readFileSync(file, 'utf8')).map(
            (className) => ({ file: relative(COMPONENTS_DIR, file), className })
        )
    )

    it('finds the classes this guard is meant to protect', () => {
        const names = usages.map(({ className }) => className)
        expect(names).toContain('event-calendar-logo')
        expect(names).toContain('event-host-logo')
        expect(names).toContain('event-calendar-logo--*')
        expect(names).toContain('event-host-logo--*')
    })

    it.each(usages)(
        '$className is styled with :global() in $file',
        ({ file, className }) => {
            const source = readFileSync(join(COMPONENTS_DIR, file), 'utf8')
            expect(findScopedSelectors(source, className)).toEqual([])
        }
    )
})

function listAstroFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const path = join(dir, entry.name)
        if (entry.isDirectory()) return listAstroFiles(path)
        return entry.name.endsWith('.astro') ? [path] : []
    })
}

function findProgressiveImageClasses(source: string): string[] {
    const tags = source.match(/<ProgressiveImage\b[^>]*>/gs) ?? []
    return tags.flatMap((tag) => {
        const match =
            tag.match(/\sclass="([^"]+)"/) ?? tag.match(/\sclass=\{`([^`]+)`\}/)
        if (!match) return []
        return match[1]
            .split(/\s+/)
            .filter(Boolean)
            .map((name) => name.replace(/\$\{[^}]*\}.*$/, '*'))
    })
}

function findScopedSelectors(source: string, className: string): string[] {
    const styleBlocks = [
        ...source.matchAll(
            /<style(?![^>]*is:global)[^>]*>([\s\S]*?)<\/style>/g
        ),
    ]
    const isPrefix = className.endsWith('*')
    const name = escapeRegExp(isPrefix ? className.slice(0, -1) : className)
    const selector = new RegExp(
        `(?<!:global\\()\\.${name}${isPrefix ? '[\\w-]*' : '(?![\\w-])'}`,
        'g'
    )
    return styleBlocks.flatMap(([, css]) => css.match(selector) ?? [])
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
