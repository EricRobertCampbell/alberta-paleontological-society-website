import { describe, expect, it } from 'vitest'
import { eventOverlapsDate, filterEventsOverlappingDate } from './eventSorting'

describe('eventOverlapsDate', () => {
    it('matches a single-day event on that day', () => {
        expect(
            eventOverlapsDate(
                { startDate: '2026-03-15', endDate: '2026-03-15' },
                '2026-03-15'
            )
        ).toBe(true)
    })

    it('misses a single-day event on another day', () => {
        expect(
            eventOverlapsDate(
                { startDate: '2026-03-15', endDate: '2026-03-15' },
                '2026-03-16'
            )
        ).toBe(false)
    })

    it('matches the first, middle, and last day of a multi-day event', () => {
        const frontmatter = {
            startDate: '2026-03-13',
            endDate: '2026-03-15',
        }
        expect(eventOverlapsDate(frontmatter, '2026-03-13')).toBe(true)
        expect(eventOverlapsDate(frontmatter, '2026-03-14')).toBe(true)
        expect(eventOverlapsDate(frontmatter, '2026-03-15')).toBe(true)
    })

    it('treats a missing end date as the start date', () => {
        expect(
            eventOverlapsDate({ startDate: '2026-04-01' }, '2026-04-01')
        ).toBe(true)
        expect(
            eventOverlapsDate({ startDate: '2026-04-01' }, '2026-04-02')
        ).toBe(false)
    })

    it('uses the date portion of start and end datetimes', () => {
        expect(
            eventOverlapsDate(
                {
                    start: '2026-05-10T18:30:00-06:00',
                    end: '2026-05-10T21:00:00-06:00',
                },
                '2026-05-10'
            )
        ).toBe(true)
        expect(
            eventOverlapsDate(
                {
                    start: '2026-05-10T18:30:00-06:00',
                    end: '2026-05-10T21:00:00-06:00',
                },
                '2026-05-11'
            )
        ).toBe(false)
    })

    it('returns false when there is no start', () => {
        expect(eventOverlapsDate({ endDate: '2026-06-01' }, '2026-06-01')).toBe(
            false
        )
        expect(eventOverlapsDate({}, '2026-06-01')).toBe(false)
    })

    it('matches a same-day start and end like a registration-deadline entry', () => {
        expect(
            eventOverlapsDate(
                {
                    title: 'Registration Deadline for Field Trip',
                    startDate: '2026-07-01',
                    endDate: '2026-07-01',
                },
                '2026-07-01'
            )
        ).toBe(true)
    })
})

describe('filterEventsOverlappingDate', () => {
    it('keeps only events whose range includes the date', () => {
        const events = [
            {
                id: 'a',
                remarkPluginFrontmatter: {
                    startDate: '2026-08-01',
                    endDate: '2026-08-01',
                },
            },
            {
                id: 'b',
                remarkPluginFrontmatter: {
                    startDate: '2026-08-02',
                    endDate: '2026-08-03',
                },
            },
            {
                id: 'c',
                remarkPluginFrontmatter: {
                    startDate: '2026-08-02',
                    endDate: '2026-08-02',
                },
            },
        ]

        expect(filterEventsOverlappingDate(events, '2026-08-02')).toEqual([
            events[1],
            events[2],
        ])
    })
})
