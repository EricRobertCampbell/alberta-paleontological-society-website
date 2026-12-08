export type EventCalendarTiming = {
    start?: string
    end?: string
    startDate?: string
    endDate?: string
}

export type EventCalendarExportInput = EventCalendarTiming & {
    title: string
    location?: string
    details: string
}

export type EventIcsExportInput = EventCalendarExportInput & {
    slug: string
}

export function shouldShowCalendarActions({
    isRegistrationDeadline = false,
    frontmatter,
}: {
    isRegistrationDeadline?: boolean
    frontmatter: EventCalendarTiming
}): boolean {
    if (isRegistrationDeadline) {
        return false
    }
    return isEventTimingExportable(frontmatter)
}

export function isEventTimingExportable(
    frontmatter: EventCalendarTiming
): boolean {
    if (frontmatter.start) {
        return Boolean(frontmatter.end)
    }
    return Boolean(frontmatter.startDate)
}

export const CALENDAR_SNAPSHOT_WARNING =
    'This is a one-time copy from the Alberta Palaeontological Society website. It will not update if the website event changes.'

export function buildCalendarDescription({
    bodyMarkdown = '',
    detailsLink,
}: {
    bodyMarkdown?: string
    detailsLink?: string
}): string {
    const body = markdownToPlainText(bodyMarkdown).trim()
    const link = detailsLink?.trim()
    const parts: string[] = []
    if (body) {
        parts.push(body)
    }
    if (link) {
        parts.push(link)
    }
    parts.push(CALENDAR_SNAPSHOT_WARNING)
    return parts.join('\n\n')
}

export function markdownToPlainText(markdown: string): string {
    let text = markdown.replace(/\r\n/g, '\n')
    text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '$1')
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    text = text.replace(/^#{1,6}\s+/gm, '')
    text = text.replace(/(\*\*|__)(.*?)\1/g, '$2')
    text = text.replace(/(\*|_)(.*?)\1/g, '$2')
    text = text.replace(/`([^`]+)`/g, '$1')
    text = text.replace(/<[^>]+>/g, '')
    text = text.replace(/[ \t]+\n/g, '\n')
    return text.trim()
}

export function buildGoogleCalendarUrl(
    input: EventCalendarExportInput
): string {
    const params = new URLSearchParams()
    params.set('action', 'TEMPLATE')
    params.set('text', input.title)
    params.set('dates', googleDatesParam(input))
    if (input.location) {
        params.set('location', input.location)
    }
    if (input.details) {
        params.set('details', input.details)
    }
    return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export function buildIcsCalendar(input: EventIcsExportInput): string {
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Alberta Palaeontological Society//Events//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${icsUid(input.slug)}`,
        `DTSTAMP:${toIcsUtcStamp(new Date().toISOString())}`,
        `SUMMARY:${escapeIcsText(input.title)}`,
        ...icsDateLines(input),
    ]
    if (input.location) {
        lines.push(`LOCATION:${escapeIcsText(input.location)}`)
    }
    if (input.details) {
        lines.push(`DESCRIPTION:${escapeIcsText(input.details)}`)
    }
    lines.push('END:VEVENT', 'END:VCALENDAR', '')
    return lines.map(foldIcsLine).join('\r\n')
}

export function icsDownloadFilename(slug: string): string {
    return `${slug}.ics`
}

export function addOneCalendarDay(dateString: string): string {
    const [yearText, monthText, dayText] = dateString.split('-')
    let year = Number(yearText)
    let month = Number(monthText)
    let day = Number(dayText)
    const daysInMonth = daysInCalendarMonth(year, month)
    day += 1
    if (day > daysInMonth) {
        day = 1
        month += 1
    }
    if (month > 12) {
        month = 1
        year += 1
    }
    return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function googleDatesParam(input: EventCalendarTiming): string {
    if (input.start && input.end) {
        return `${toGoogleUtcStamp(input.start)}/${toGoogleUtcStamp(input.end)}`
    }
    const startDate = input.startDate
    if (!startDate) {
        throw new Error('Cannot build Google dates without start or startDate')
    }
    const inclusiveEnd = input.endDate || startDate
    const exclusiveEnd = addOneCalendarDay(inclusiveEnd)
    return `${compactDate(startDate)}/${compactDate(exclusiveEnd)}`
}

function icsDateLines(input: EventCalendarTiming): string[] {
    if (input.start && input.end) {
        return [
            `DTSTART:${toIcsUtcStamp(input.start)}`,
            `DTEND:${toIcsUtcStamp(input.end)}`,
        ]
    }
    const startDate = input.startDate
    if (!startDate) {
        throw new Error('Cannot build ICS dates without start or startDate')
    }
    const inclusiveEnd = input.endDate || startDate
    const exclusiveEnd = addOneCalendarDay(inclusiveEnd)
    return [
        `DTSTART;VALUE=DATE:${compactDate(startDate)}`,
        `DTEND;VALUE=DATE:${compactDate(exclusiveEnd)}`,
    ]
}

function icsUid(slug: string): string {
    return `aps-event-${slug}@albertapaleo.org`
}

function toGoogleUtcStamp(isoWithOffset: string): string {
    return toIcsUtcStamp(isoWithOffset)
}

function toIcsUtcStamp(isoWithOffset: string): string {
    const date = new Date(isoWithOffset)
    if (Number.isNaN(date.getTime())) {
        throw new Error(
            `Invalid datetime for calendar export: ${isoWithOffset}`
        )
    }
    const year = date.getUTCFullYear()
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    const day = String(date.getUTCDate()).padStart(2, '0')
    const hour = String(date.getUTCHours()).padStart(2, '0')
    const minute = String(date.getUTCMinutes()).padStart(2, '0')
    const second = String(date.getUTCSeconds()).padStart(2, '0')
    return `${year}${month}${day}T${hour}${minute}${second}Z`
}

function compactDate(dateString: string): string {
    return dateString.replaceAll('-', '')
}

function escapeIcsText(value: string): string {
    return value
        .replaceAll('\\', '\\\\')
        .replaceAll(';', '\\;')
        .replaceAll(',', '\\,')
        .replaceAll('\r\n', '\n')
        .replaceAll('\n', '\\n')
}

function foldIcsLine(line: string): string {
    if (line.length <= 75) {
        return line
    }
    const parts: string[] = []
    let remaining = line
    parts.push(remaining.slice(0, 75))
    remaining = remaining.slice(75)
    while (remaining.length > 0) {
        parts.push(` ${remaining.slice(0, 74)}`)
        remaining = remaining.slice(74)
    }
    return parts.join('\r\n')
}

function daysInCalendarMonth(year: number, month: number): number {
    if (month === 2) {
        const leap = year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0)
        return leap ? 29 : 28
    }
    if ([4, 6, 9, 11].includes(month)) {
        return 30
    }
    return 31
}
