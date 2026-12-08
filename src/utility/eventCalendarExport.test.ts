import { describe, expect, it } from 'vitest'
import {
    addOneCalendarDay,
    buildCalendarDescription,
    buildGoogleCalendarUrl,
    buildIcsCalendar,
    CALENDAR_SNAPSHOT_WARNING,
    icsDownloadFilename,
    isEventTimingExportable,
    markdownToPlainText,
    shouldShowCalendarActions,
} from './eventCalendarExport'

describe('isEventTimingExportable', () => {
    it('allows timed events with start and end', () => {
        expect(
            isEventTimingExportable({
                start: '2026-02-20T19:30:00-07:00',
                end: '2026-02-20T21:00:00-07:00',
            })
        ).toBe(true)
    })

    it('rejects timed start without end', () => {
        expect(
            isEventTimingExportable({
                start: '2026-02-17T00:00:00-07:00',
            })
        ).toBe(false)
    })

    it('allows date-only startDate without endDate', () => {
        expect(
            isEventTimingExportable({
                startDate: '2026-03-14',
            })
        ).toBe(true)
    })

    it('allows date-only startDate and endDate', () => {
        expect(
            isEventTimingExportable({
                startDate: '2026-07-14',
                endDate: '2026-07-16',
            })
        ).toBe(true)
    })

    it('rejects empty frontmatter timing', () => {
        expect(isEventTimingExportable({})).toBe(false)
    })
})

describe('shouldShowCalendarActions', () => {
    it('hides actions on registration-deadline cards', () => {
        expect(
            shouldShowCalendarActions({
                isRegistrationDeadline: true,
                frontmatter: {
                    start: '2026-02-20T19:30:00-07:00',
                    end: '2026-02-20T21:00:00-07:00',
                },
            })
        ).toBe(false)
    })

    it('shows actions for exportable normal cards', () => {
        expect(
            shouldShowCalendarActions({
                isRegistrationDeadline: false,
                frontmatter: { startDate: '2026-03-14' },
            })
        ).toBe(true)
    })
})

describe('markdownToPlainText', () => {
    it('keeps link URLs readable', () => {
        expect(
            markdownToPlainText(
                'See [the form](https://example.com/form) tonight.'
            )
        ).toBe('See the form (https://example.com/form) tonight.')
    })

    it('strips emphasis and headings', () => {
        expect(markdownToPlainText('## Hello\n\n**bold** and _italic_')).toBe(
            'Hello\n\nbold and italic'
        )
    })
})

describe('buildCalendarDescription', () => {
    it('uses the full plain body and appends the snapshot warning', () => {
        expect(
            buildCalendarDescription({
                bodyMarkdown: 'Line one.\n\nLine two.',
            })
        ).toBe(`Line one.\n\nLine two.\n\n${CALENDAR_SNAPSHOT_WARNING}`)
    })

    it('appends detailsLink only when present, then the snapshot warning', () => {
        expect(
            buildCalendarDescription({
                bodyMarkdown: 'Hello',
                detailsLink: 'https://example.com/more',
            })
        ).toBe(
            `Hello\n\nhttps://example.com/more\n\n${CALENDAR_SNAPSHOT_WARNING}`
        )
        expect(
            buildCalendarDescription({
                bodyMarkdown: 'Hello',
            })
        ).toBe(`Hello\n\n${CALENDAR_SNAPSHOT_WARNING}`)
    })

    it('does not invent a stable event URL', () => {
        expect(
            buildCalendarDescription({
                bodyMarkdown: 'Hello',
            })
        ).not.toContain('/events/stable/')
    })
})

describe('buildGoogleCalendarUrl', () => {
    it('builds a TEMPLATE URL with timed UTC dates', () => {
        const url = buildGoogleCalendarUrl({
            title: 'Monthly Meeting',
            start: '2026-02-20T19:30:00-07:00',
            end: '2026-02-20T21:00:00-07:00',
            location: 'Calgary, Alberta',
            details: 'Bring a friend.',
        })
        const parsed = new URL(url)
        expect(parsed.origin + parsed.pathname).toBe(
            'https://calendar.google.com/calendar/render'
        )
        expect(parsed.searchParams.get('action')).toBe('TEMPLATE')
        expect(parsed.searchParams.get('text')).toBe('Monthly Meeting')
        expect(parsed.searchParams.get('dates')).toBe(
            '20260221T023000Z/20260221T040000Z'
        )
        expect(parsed.searchParams.get('location')).toBe('Calgary, Alberta')
        expect(parsed.searchParams.get('details')).toBe('Bring a friend.')
    })

    it('builds all-day dates with exclusive end', () => {
        const url = buildGoogleCalendarUrl({
            title: 'Field Trip',
            startDate: '2026-07-14',
            endDate: '2026-07-16',
            details: '',
        })
        const parsed = new URL(url)
        expect(parsed.searchParams.get('dates')).toBe('20260714/20260717')
    })

    it('uses a single all-day day when endDate is missing', () => {
        const url = buildGoogleCalendarUrl({
            title: 'Symposium Day 1',
            startDate: '2026-03-14',
            details: '',
        })
        const parsed = new URL(url)
        expect(parsed.searchParams.get('dates')).toBe('20260314/20260315')
    })
})

describe('buildIcsCalendar', () => {
    it('emits a timed VEVENT with UTC timestamps and stable UID', () => {
        const ics = buildIcsCalendar({
            title: 'Monthly Meeting',
            slug: '2026-02-20-monthlyMeeting',
            start: '2026-02-20T19:30:00-07:00',
            end: '2026-02-20T21:00:00-07:00',
            location: 'Calgary, Alberta',
            details: 'Line; with, special\\chars',
        })
        expect(ics).toContain('BEGIN:VCALENDAR')
        expect(ics).toContain('BEGIN:VEVENT')
        expect(ics).toContain(
            'UID:aps-event-2026-02-20-monthlyMeeting@albertapaleo.org'
        )
        expect(ics).toMatch(/DTSTAMP:\d{8}T\d{6}Z/)
        expect(ics).toContain('DTSTART:20260221T023000Z')
        expect(ics).toContain('DTEND:20260221T040000Z')
        expect(ics).toContain('SUMMARY:Monthly Meeting')
        expect(ics).toContain('LOCATION:Calgary\\, Alberta')
        expect(ics).toContain('DESCRIPTION:Line\\; with\\, special\\\\chars')
        expect(ics).toContain('END:VEVENT')
        expect(ics).toContain('END:VCALENDAR')
    })

    it('emits all-day VALUE=DATE with exclusive end', () => {
        const ics = buildIcsCalendar({
            title: 'Field Trip',
            slug: '2026-07-14-green-river-field-trip',
            startDate: '2026-07-14',
            endDate: '2026-07-16',
            details: 'Pack water.',
        })
        expect(ics).toContain('DTSTART;VALUE=DATE:20260714')
        expect(ics).toContain('DTEND;VALUE=DATE:20260717')
    })
})

describe('addOneCalendarDay', () => {
    it('increments across month boundaries without Date timezone shifts', () => {
        expect(addOneCalendarDay('2026-01-31')).toBe('2026-02-01')
        expect(addOneCalendarDay('2026-12-31')).toBe('2027-01-01')
    })
})

describe('icsDownloadFilename', () => {
    it('uses the slug', () => {
        expect(icsDownloadFilename('2026-02-20-monthlyMeeting')).toBe(
            '2026-02-20-monthlyMeeting.ics'
        )
    })
})
