import { getStartDate } from './eventSorting'
import { extractReferenceId } from './functions'
import { getYouTubeEmbedUrl } from './youtube'

export type TalkRecordingKind = 'monthly' | 'symposium' | 'other'

export interface TalkRecordingEventInput {
    slug: string
    data: {
        type?: string
        start?: string
        startDate?: string
        talks?: Array<string | { id: string } | null | undefined>
    }
}

export interface TalkRecordingTalkInput {
    slug: string
    body?: string
    data: {
        title?: string
        speaker?: string
        youtubeLink?: string
    }
}

export interface TalkRecording {
    talkSlug: string
    title?: string
    speaker?: string
    youtubeLink: string
    body: string
    eventSlug: string
    eventDate: string
    eventType?: string
    kind: TalkRecordingKind
}

export interface TalkRecordingFilters {
    q?: string
    startDate?: string
    endDate?: string
    kind?: TalkRecordingKind | ''
}

export function getTalkRecordingKind(
    eventType: string | undefined
): TalkRecordingKind {
    if (eventType === 'Monthly Meeting') {
        return 'monthly'
    }
    if (eventType === 'Symposium') {
        return 'symposium'
    }
    return 'other'
}

export function getTalkRecordings(
    events: TalkRecordingEventInput[],
    talks: TalkRecordingTalkInput[]
): TalkRecording[] {
    const talkBySlug = new Map(talks.map((talk) => [talk.slug, talk]))
    const recordings: TalkRecording[] = []

    for (const event of events) {
        const eventDate = getStartDate(event.data)
        if (!eventDate) {
            continue
        }

        const kind = getTalkRecordingKind(event.data.type)

        for (const ref of event.data.talks ?? []) {
            const talkSlug = extractReferenceId(ref)
            if (!talkSlug) {
                continue
            }

            const talk = talkBySlug.get(talkSlug)
            const youtubeLink = talk?.data.youtubeLink
            if (!talk || !youtubeLink || !getYouTubeEmbedUrl(youtubeLink)) {
                continue
            }

            recordings.push({
                talkSlug,
                title: talk.data.title,
                speaker: talk.data.speaker,
                youtubeLink,
                body: talk.body ?? '',
                eventSlug: event.slug,
                eventDate,
                eventType: event.data.type,
                kind,
            })
        }
    }

    return recordings.sort((a, b) => b.eventDate.localeCompare(a.eventDate))
}

export function filterTalkRecordings(
    recordings: TalkRecording[],
    filters: TalkRecordingFilters = {}
): TalkRecording[] {
    const query = filters.q?.trim() ?? ''
    const startDate = filters.startDate?.trim() || undefined
    const endDate = filters.endDate?.trim() || undefined
    const kind = filters.kind?.trim() || undefined

    if (startDate && endDate && startDate > endDate) {
        return []
    }

    return recordings.filter((recording) => {
        if (kind === 'monthly' || kind === 'symposium' || kind === 'other') {
            if (recording.kind !== kind) {
                return false
            }
        }
        if (startDate && recording.eventDate < startDate) {
            return false
        }
        if (endDate && recording.eventDate > endDate) {
            return false
        }
        if (!query) {
            return true
        }
        return recordingMatchesQuery(recording, query)
    })
}

function recordingMatchesQuery(
    recording: TalkRecording,
    query: string
): boolean {
    const needle = query.toLowerCase()
    const haystack = [recording.title, recording.speaker, recording.body]
        .filter((value): value is string => Boolean(value))
        .join('\n')
        .toLowerCase()

    return haystack.includes(needle)
}
