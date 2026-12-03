import { describe, expect, it } from 'vitest'
import { isHttpOrHttpsUrl } from './isHttpOrHttpsUrl'

describe('isHttpOrHttpsUrl', () => {
    it('accepts http and https URLs', () => {
        expect(isHttpOrHttpsUrl('https://example.com/path')).toBe(true)
        expect(isHttpOrHttpsUrl('http://example.com')).toBe(true)
    })

    it('rejects non-http schemes and invalid strings', () => {
        expect(isHttpOrHttpsUrl('javascript:alert(1)')).toBe(false)
        expect(isHttpOrHttpsUrl('data:text/html,hi')).toBe(false)
        expect(isHttpOrHttpsUrl('ftp://example.com')).toBe(false)
        expect(isHttpOrHttpsUrl('not a url')).toBe(false)
    })
})
