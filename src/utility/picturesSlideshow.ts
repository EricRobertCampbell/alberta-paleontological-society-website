export type EndMode = 'loop' | 'stop' | 'reverse'
export type PlayDirection = 1 | -1
export type SlideshowTransition =
    'slide-left' | 'slide-right' | 'slide-up' | 'slide-down' | 'fade'

export type SlideshowPicture = {
    src: string
    alt: string
    caption?: string
    credit?: string
}

export type GetNextIndexParams = {
    current: number
    length: number
    /** Manual or autoplay step before reverse flips (+1 next, -1 previous). */
    step: PlayDirection
    endMode: EndMode
    playDirection: PlayDirection
}

export type GetNextIndexResult = {
    index: number
    playDirection: PlayDirection
}

export type ResolveAutoplayIntervalParams = {
    length: number
    prefersReducedMotion: boolean
    baseMs: number
}

/**
 * Advance or retreat within a slideshow under the given end-of-set mode.
 * For `reverse`, `step` should match the current `playDirection` during autoplay;
 * manual controls may pass an explicit step and still update playDirection at ends.
 */
export function getNextIndex({
    current,
    length,
    step,
    endMode,
    playDirection,
}: GetNextIndexParams): GetNextIndexResult {
    if (length <= 0) {
        return { index: 0, playDirection }
    }

    if (length === 1) {
        return { index: 0, playDirection }
    }

    if (endMode === 'loop') {
        return {
            index: (current + step + length) % length,
            playDirection,
        }
    }

    if (endMode === 'stop') {
        const next = current + step
        if (next < 0 || next >= length) {
            return { index: current, playDirection }
        }
        return { index: next, playDirection }
    }

    // reverse — move by step when still inside the set; at an end, flip and take one step the other way
    const candidate = current + step
    if (candidate >= 0 && candidate < length) {
        return { index: candidate, playDirection: step }
    }

    const flipped: PlayDirection = step === 1 ? -1 : 1
    return { index: current + flipped, playDirection: flipped }
}

export function resolveAutoplayInterval({
    length,
    prefersReducedMotion,
    baseMs,
}: ResolveAutoplayIntervalParams): number | null {
    if (length < 2 || prefersReducedMotion) {
        return null
    }
    return baseMs
}

/** Transitions that lay the track out in reverse so opposite directions animate correctly. */
export function usesReversedTrack(transition: SlideshowTransition): boolean {
    return transition === 'slide-right' || transition === 'slide-down'
}

export function toTrackIndex(
    logicalIndex: number,
    length: number,
    transition: SlideshowTransition
): number {
    if (length <= 0) return 0
    if (!usesReversedTrack(transition)) return logicalIndex
    return length - 1 - logicalIndex
}

export function toLogicalIndex(
    trackIndex: number,
    length: number,
    transition: SlideshowTransition
): number {
    if (length <= 0) return 0
    if (!usesReversedTrack(transition)) return trackIndex
    return length - 1 - trackIndex
}

/** Site-root public path: starts with a single slash, not a protocol-relative URL. */
export function isSiteRootPath(path: string): boolean {
    return /^\/(?!\/)/.test(path)
}
