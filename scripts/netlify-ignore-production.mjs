/**
 * Netlify production `ignore` helper (Node 18, zero package deps).
 * Exit 0 = skip build; exit 1 = continue build.
 *
 * @see readme/architecture/netlify-deploys.md
 */

import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export const FORMATTING_SUBJECTS = new Set([
    'chore: sync formatting and optimized images',
    'chore: formatted with prettier',
])

const ALLOW_LISTED_PREFIXES = [
    '.ai/',
    '.agents/',
    '.cursor/',
    'readme/',
    '.github/',
]

const ALLOW_LISTED_ROOT_EXACT = new Set([
    'README.md',
    'LICENSE',
    '.gitignore',
    '.prettierignore',
    '.prettierrc',
    '.commitlintrc',
    '.nvmrc',
])

/**
 * Netlify supplies full SHAs; reject anything that is not a hex object name
 * before passing values to git argv.
 * @param {string} value
 * @returns {boolean}
 */
export function isGitObjectName(value) {
    return /^[0-9a-f]{7,40}$/i.test(value)
}

/**
 * @param {string} path
 * @returns {boolean}
 */
export function isAllowListedPath(path) {
    const normalized = path.replace(/^\.\//, '')
    if (ALLOW_LISTED_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
        return true
    }
    if (ALLOW_LISTED_ROOT_EXACT.has(normalized)) {
        return true
    }
    if (/^LICENSE\..+/.test(normalized)) {
        return true
    }
    if (/^\.prettierrc\..+/.test(normalized)) {
        return true
    }
    if (/^\.commitlintrc\..+/.test(normalized)) {
        return true
    }
    return false
}

/**
 * @param {{
 *   subject?: string
 *   changedPaths?: string[]
 *   cachedRef?: string
 *   commitRef?: string
 * }} input
 * @returns {boolean} true = skip production build
 */
export function shouldSkipProductionBuild({
    subject = '',
    changedPaths = [],
    cachedRef = '',
    commitRef = '',
} = {}) {
    if (!cachedRef || !commitRef) {
        return false
    }

    const trimmedSubject = subject.trim()
    if (FORMATTING_SUBJECTS.has(trimmedSubject)) {
        return true
    }

    if (changedPaths.length === 0) {
        return false
    }

    return changedPaths.every(isAllowListedPath)
}

export function isExecutedDirectly(argv1 = process.argv[1]) {
    if (!argv1) {
        return false
    }
    return import.meta.url === pathToFileURL(resolve(argv1)).href
}

export function main() {
    const cachedRef = process.env.CACHED_COMMIT_REF || ''
    const commitRef = process.env.COMMIT_REF || ''

    if (!isGitObjectName(cachedRef) || !isGitObjectName(commitRef)) {
        process.exit(1)
    }

    let subject = ''
    let changedPaths = []

    try {
        subject = execFileSync('git', ['log', '-1', `--pretty=%s`, commitRef], {
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
        }).trim()
        const diff = execFileSync(
            'git',
            ['diff', '--name-only', cachedRef, commitRef],
            {
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'pipe'],
            }
        ).trim()
        changedPaths = diff ? diff.split('\n').filter(Boolean) : []
    } catch {
        process.exit(1)
    }

    const skip = shouldSkipProductionBuild({
        subject,
        changedPaths,
        cachedRef,
        commitRef,
    })
    process.exit(skip ? 0 : 1)
}

if (isExecutedDirectly()) {
    main()
}
