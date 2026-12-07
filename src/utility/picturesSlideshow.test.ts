import { describe, expect, it } from 'vitest'
import {
    getNextIndex,
    isSiteRootPath,
    resolveAutoplayInterval,
    toLogicalIndex,
    toTrackIndex,
    type PlayDirection,
} from './picturesSlideshow'

describe('getNextIndex', () => {
    it('returns the same index for an empty set', () => {
        expect(
            getNextIndex({
                current: 0,
                length: 0,
                step: 1,
                endMode: 'loop',
                playDirection: 1,
            })
        ).toEqual({ index: 0, playDirection: 1 })
    })

    it('stays on the only picture for a single-item set', () => {
        expect(
            getNextIndex({
                current: 0,
                length: 1,
                step: 1,
                endMode: 'loop',
                playDirection: 1,
            })
        ).toEqual({ index: 0, playDirection: 1 })
    })

    describe('loop', () => {
        it('advances and wraps from last to first', () => {
            expect(
                getNextIndex({
                    current: 0,
                    length: 3,
                    step: 1,
                    endMode: 'loop',
                    playDirection: 1,
                })
            ).toEqual({ index: 1, playDirection: 1 })

            expect(
                getNextIndex({
                    current: 2,
                    length: 3,
                    step: 1,
                    endMode: 'loop',
                    playDirection: 1,
                })
            ).toEqual({ index: 0, playDirection: 1 })
        })

        it('moves backward and wraps from first to last', () => {
            expect(
                getNextIndex({
                    current: 0,
                    length: 3,
                    step: -1,
                    endMode: 'loop',
                    playDirection: 1,
                })
            ).toEqual({ index: 2, playDirection: 1 })
        })
    })

    describe('stop', () => {
        it('clamps at the ends and does not wrap', () => {
            expect(
                getNextIndex({
                    current: 2,
                    length: 3,
                    step: 1,
                    endMode: 'stop',
                    playDirection: 1,
                })
            ).toEqual({ index: 2, playDirection: 1 })

            expect(
                getNextIndex({
                    current: 0,
                    length: 3,
                    step: -1,
                    endMode: 'stop',
                    playDirection: 1,
                })
            ).toEqual({ index: 0, playDirection: 1 })
        })

        it('still moves within the open range', () => {
            expect(
                getNextIndex({
                    current: 1,
                    length: 3,
                    step: 1,
                    endMode: 'stop',
                    playDirection: 1,
                })
            ).toEqual({ index: 2, playDirection: 1 })
        })
    })

    describe('reverse', () => {
        it('flips play direction at the last slide during autoplay forward', () => {
            expect(
                getNextIndex({
                    current: 2,
                    length: 3,
                    step: 1,
                    endMode: 'reverse',
                    playDirection: 1,
                })
            ).toEqual({ index: 1, playDirection: -1 as PlayDirection })
        })

        it('flips play direction at the first slide during autoplay backward', () => {
            expect(
                getNextIndex({
                    current: 0,
                    length: 3,
                    step: -1,
                    endMode: 'reverse',
                    playDirection: -1,
                })
            ).toEqual({ index: 1, playDirection: 1 as PlayDirection })
        })

        it('continues in the current play direction away from the ends', () => {
            expect(
                getNextIndex({
                    current: 1,
                    length: 3,
                    step: 1,
                    endMode: 'reverse',
                    playDirection: 1,
                })
            ).toEqual({ index: 2, playDirection: 1 })
        })
    })
})

describe('resolveAutoplayInterval', () => {
    const baseMs = 5000

    it('returns null when there are fewer than two pictures', () => {
        expect(
            resolveAutoplayInterval({
                length: 1,
                prefersReducedMotion: false,
                baseMs,
            })
        ).toBeNull()
    })

    it('returns null when the visitor prefers reduced motion', () => {
        expect(
            resolveAutoplayInterval({
                length: 4,
                prefersReducedMotion: true,
                baseMs,
            })
        ).toBeNull()
    })

    it('returns the base interval when autoplay is allowed', () => {
        expect(
            resolveAutoplayInterval({
                length: 4,
                prefersReducedMotion: false,
                baseMs,
            })
        ).toBe(baseMs)
    })
})

describe('track index mapping', () => {
    it('leaves indices unchanged for fade and slide-left', () => {
        expect(toTrackIndex(1, 4, 'fade')).toBe(1)
        expect(toLogicalIndex(1, 4, 'slide-left')).toBe(1)
    })

    it('mirrors indices for slide-right and slide-down', () => {
        expect(toTrackIndex(0, 4, 'slide-right')).toBe(3)
        expect(toTrackIndex(3, 4, 'slide-down')).toBe(0)
        expect(toLogicalIndex(0, 4, 'slide-right')).toBe(3)
        expect(toLogicalIndex(2, 4, 'slide-down')).toBe(1)
    })

    it('round-trips logical indices through the track mapping', () => {
        for (const transition of ['slide-right', 'slide-down'] as const) {
            for (let i = 0; i < 5; i++) {
                const track = toTrackIndex(i, 5, transition)
                expect(toLogicalIndex(track, 5, transition)).toBe(i)
            }
        }
    })
})

describe('isSiteRootPath', () => {
    it('accepts site-root paths and rejects protocol-relative or remote URLs', () => {
        expect(isSiteRootPath('/fieldTripPictures/2021-1/tyndallBig.jpg')).toBe(
            true
        )
        expect(isSiteRootPath('//evil.example/x.jpg')).toBe(false)
        expect(isSiteRootPath('https://evil.example/x.jpg')).toBe(false)
        expect(isSiteRootPath('fieldTripPictures/x.jpg')).toBe(false)
    })
})
