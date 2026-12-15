import { describe, expect, it } from 'vitest'
import { APS_HOST_NAME } from './constants'
import { getHostLogoFit, getHostLogoLocation } from './filters'

describe('getHostLogoFit', () => {
    it('uses the square fit for square marks', () => {
        for (const host of [
            APS_HOST_NAME,
            'University of Alberta Palaeontological Society',
            'University of Saskatchewan Palaeobiology Club',
            'Royal Tyrrell Museum of Palaeontology',
            'Royal Tyrrell Museum',
            'Tumbler Ridge Museum',
        ]) {
            expect(getHostLogoFit({ host })).toBe('square')
        }
    })

    it('treats a missing host as the APS square mark', () => {
        expect(getHostLogoFit({})).toBe('square')
    })

    it('crops wordmarks that pair an icon with unreadable text down to the icon', () => {
        expect(
            getHostLogoFit({ host: 'Philip J. Currie Dinosaur Museum' })
        ).toBe('icon')
        expect(
            getHostLogoFit({
                host: "Devil's Coulee Dinosaur Heritage Museum",
            })
        ).toBe('icon')
    })

    it('keeps the lettermark wide for the Royal Alberta Museum', () => {
        expect(getHostLogoFit({ host: 'Royal Alberta Museum' })).toBe('wide')
    })

    it('falls back to square for a host without a logo', () => {
        expect(getHostLogoFit({ host: 'Some Unknown Host' })).toBe('square')
        expect(getHostLogoLocation({ host: 'Some Unknown Host' })).toBe('')
    })
})
