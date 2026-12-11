import { describe, expect, it } from 'vitest'
import {
    filterTalkRecordings,
    getTalkRecordings,
    type TalkRecordingEventInput,
    type TalkRecordingTalkInput,
} from '../talkRecordings'

const events: TalkRecordingEventInput[] = [
    {
        slug: '2025-10-17-monthlyMeeting',
        data: {
            type: 'Monthly Meeting',
            start: '2025-10-17T19:30:00-06:00',
            talks: ['2025-10-17-tako-koning-joggins'],
        },
    },
    {
        slug: '2026-01-16-monthlyMeeting',
        data: {
            type: 'Monthly Meeting',
            start: '2026-01-16T19:30:00-07:00',
            talks: [
                '2026-01-16-katie-kreutzer-amber',
                '2026-01-16-andre-mueller-dragonfly',
                { id: '2026-01-16-ben-egan-staphylinid' },
            ],
        },
    },
    {
        slug: '2026-09-18-monthlyMeeting',
        data: {
            type: 'Monthly Meeting',
            start: '2026-09-18T19:30:00-06:00',
            talks: ['2026-09-18-luke-nelson-enchodus'],
        },
    },
    {
        slug: '2026-09-18-with-invalid',
        data: {
            type: 'Monthly Meeting',
            start: '2026-09-18T19:30:00-06:00',
            talks: ['2026-09-18-invalid-link'],
        },
    },
    {
        slug: '2025-03-1516-symposium',
        data: {
            type: 'Symposium',
            start: '2025-03-15T09:00:00-06:00',
            talks: ['2025-03-15-emily-bamforth-tyrant-lizards'],
        },
    },
]

const talks: TalkRecordingTalkInput[] = [
    {
        slug: '2025-10-17-tako-koning-joggins',
        body: '## Bio\nTako bio.\n## Abstract\nJoggins cliffs.',
        data: {
            title: 'Joggins, Nova Scotia',
            speaker: 'Tako Koning, Consulting Geologist',
            youtubeLink: 'https://youtu.be/mHm55ItFQ8U',
        },
    },
    {
        slug: '2026-01-16-katie-kreutzer-amber',
        body: '## Abstract\nPaleocene amber.',
        data: {
            title: 'First report of Paleocene amber',
            speaker: 'Katie Kreutzer',
            youtubeLink: 'https://www.youtube.com/watch?v=buYbvmKUaq8',
        },
    },
    {
        slug: '2026-01-16-andre-mueller-dragonfly',
        body: '',
        data: {
            title: 'First Impressions are important!',
            speaker: 'Andre Mueller',
            youtubeLink: 'https://www.youtube.com/watch?v=buYbvmKUaq8',
        },
    },
    {
        slug: '2026-01-16-ben-egan-staphylinid',
        body: '## Bio\nBen bio.',
        data: {
            title: 'Describing a new species of Staphylinid beetle',
            speaker: 'Ben Egan',
            youtubeLink: 'https://www.youtube.com/watch?v=buYbvmKUaq8',
        },
    },
    {
        slug: '2026-09-18-luke-nelson-enchodus',
        body: '## Abstract\nEnchodus teeth.',
        data: {
            title: 'Enchodus',
            speaker: 'Luke Nelson',
        },
    },
    {
        slug: 'orphan-with-link',
        body: '',
        data: {
            title: 'Orphan',
            speaker: 'Nobody',
            youtubeLink: 'https://youtu.be/mHm55ItFQ8U',
        },
    },
    {
        slug: '2026-09-18-invalid-link',
        body: '',
        data: {
            title: 'Bad link talk',
            speaker: 'Tester',
            youtubeLink: 'https://example.com/not-youtube',
        },
    },
    {
        slug: '2025-03-15-emily-bamforth-tyrant-lizards',
        body: '## Abstract\nCanadian T. rex.',
        data: {
            title: 'Tyrant Lizard Kings and Queens',
            speaker: 'Dr. Emily Bamforth',
            youtubeLink: 'https://www.youtube.com/watch?v=zp8cx5-c0Sw',
        },
    },
]

describe('getTalkRecordings', () => {
    it('collects talks with youtube links from event refs, newest first', () => {
        const rows = getTalkRecordings(events, talks)
        expect(rows.map((row) => row.talkSlug)).toEqual([
            '2026-01-16-katie-kreutzer-amber',
            '2026-01-16-andre-mueller-dragonfly',
            '2026-01-16-ben-egan-staphylinid',
            '2025-10-17-tako-koning-joggins',
            '2025-03-15-emily-bamforth-tyrant-lizards',
        ])
        expect(rows[0].eventDate).toBe('2026-01-16')
        expect(rows[0].eventSlug).toBe('2026-01-16-monthlyMeeting')
        expect(rows[0].kind).toBe('monthly')
        expect(rows[3].eventDate).toBe('2025-10-17')
        expect(rows[4].kind).toBe('symposium')
    })

    it('omits talks without youtubeLink, invalid youtube URLs, and orphan talks', () => {
        const rows = getTalkRecordings(events, talks)
        expect(rows.some((row) => row.talkSlug.includes('luke'))).toBe(false)
        expect(rows.some((row) => row.talkSlug === 'orphan-with-link')).toBe(
            false
        )
        expect(
            rows.some((row) => row.talkSlug === '2026-09-18-invalid-link')
        ).toBe(false)
    })

    it('keeps one row per speaker when several talks share a video', () => {
        const shared = getTalkRecordings(events, talks).filter((row) =>
            row.youtubeLink?.includes('buYbvmKUaq8')
        )
        expect(shared).toHaveLength(3)
        expect(new Set(shared.map((row) => row.speaker)).size).toBe(3)
    })
})

describe('filterTalkRecordings', () => {
    const rows = getTalkRecordings(events, talks)

    it('filters by free-text query over title, speaker, and body', () => {
        expect(
            filterTalkRecordings(rows, { q: 'amber' }).map((r) => r.talkSlug)
        ).toEqual(['2026-01-16-katie-kreutzer-amber'])
        expect(
            filterTalkRecordings(rows, { q: 'tako' }).map((r) => r.talkSlug)
        ).toEqual(['2025-10-17-tako-koning-joggins'])
        expect(
            filterTalkRecordings(rows, { q: 'joggins cliffs' }).map(
                (r) => r.talkSlug
            )
        ).toEqual(['2025-10-17-tako-koning-joggins'])
    })

    it('treats empty or whitespace query as no text filter', () => {
        expect(filterTalkRecordings(rows, { q: '   ' })).toHaveLength(
            rows.length
        )
        expect(filterTalkRecordings(rows, {})).toHaveLength(rows.length)
    })

    it('filters by optional start and end dates', () => {
        expect(
            filterTalkRecordings(rows, { startDate: '2026-01-01' }).map(
                (r) => r.eventDate
            )
        ).toEqual(['2026-01-16', '2026-01-16', '2026-01-16'])
        expect(
            filterTalkRecordings(rows, { endDate: '2025-12-31' }).map(
                (r) => r.talkSlug
            )
        ).toEqual([
            '2025-10-17-tako-koning-joggins',
            '2025-03-15-emily-bamforth-tyrant-lizards',
        ])
        expect(
            filterTalkRecordings(rows, {
                startDate: '2025-10-01',
                endDate: '2025-10-31',
            }).map((r) => r.talkSlug)
        ).toEqual(['2025-10-17-tako-koning-joggins'])
    })

    it('returns no rows for an inverted date range', () => {
        expect(
            filterTalkRecordings(rows, {
                startDate: '2026-02-01',
                endDate: '2025-01-01',
            })
        ).toEqual([])
    })

    it('keeps talks that omit abstract or bio when other fields match', () => {
        expect(
            filterTalkRecordings(rows, { q: 'andre' }).map((r) => r.talkSlug)
        ).toEqual(['2026-01-16-andre-mueller-dragonfly'])
    })

    it('filters by monthly or symposium kind', () => {
        expect(
            filterTalkRecordings(rows, { kind: 'symposium' }).map(
                (r) => r.talkSlug
            )
        ).toEqual(['2025-03-15-emily-bamforth-tyrant-lizards'])
        expect(
            filterTalkRecordings(rows, { kind: 'monthly' }).every(
                (r) => r.kind === 'monthly'
            )
        ).toBe(true)
        expect(filterTalkRecordings(rows, { kind: 'monthly' })).toHaveLength(4)
    })
})
