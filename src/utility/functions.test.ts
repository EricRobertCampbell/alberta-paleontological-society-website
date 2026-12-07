import { describe, expect, it } from 'vitest'
import { generateEventDateTimeString } from './functions'

describe('runtime timezone data', () => {
    it('includes Alberta permanent UTC-6 rules (tzdata 2026c or later)', () => {
        const tz = process.versions.tz
        expect(tz).toBeDefined()
        expect(tz! >= '2026c').toBe(true)
    })
})

describe('generateEventDateTimeString', () => {
    it('shows the November 2026 meeting at 7:30 p.m.', () => {
        expect(
            generateEventDateTimeString({
                start: '2026-11-20T19:30:00-06:00',
                end: '2026-11-20T21:00:00-06:00',
                startDate: undefined,
                endDate: undefined,
            })
        ).toBe('Friday, November 20, 2026, 7:30 p.m. - 9:00 p.m.')
    })

    it('shows a winter 2025 meeting at 7:30 p.m.', () => {
        expect(
            generateEventDateTimeString({
                start: '2025-11-21T19:30:00-07:00',
                end: '2025-11-21T21:00:00-07:00',
                startDate: undefined,
                endDate: undefined,
            })
        ).toBe('Friday, November 21, 2025, 7:30 p.m. - 9:00 p.m.')
    })
})
