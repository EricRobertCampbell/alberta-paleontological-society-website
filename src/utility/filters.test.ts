import path from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { APS_HOST_NAME } from './constants'
import {
    calendarHostLabel,
    getHostLogoFit,
    getHostLogoLocation,
} from './filters'
import {
    hostLogoMarkIsVisibleOnExternalChip,
    markIsVisibleFromOpaqueLuminances,
} from './hostLogoContrast'

const publicRoot = path.resolve(process.cwd(), 'public')

const pictureHosts = [
    {
        host: 'Philip J. Currie Dinosaur Museum',
        file: '/logos/hosts/pjcdm-troodon.png',
    },
    {
        host: "Devil's Coulee Dinosaur Heritage Museum",
        file: '/logos/hosts/devils-coulee-icon.png',
    },
    {
        host: 'Royal Alberta Museum',
        file: '/logos/hosts/ram-mammoth.png',
    },
    {
        host: 'Royal Tyrrell Museum of Palaeontology',
        file: '/logos/hosts/tyrrell-dinosaur.png',
    },
    {
        host: 'Royal Tyrrell Museum',
        file: '/logos/hosts/tyrrell-dinosaur.png',
    },
    {
        host: 'University of Alberta Palaeontological Society',
        file: '/logos/hosts/uofa-palaeo.png',
    },
    {
        host: 'University of Saskatchewan Palaeobiology Club',
        file: '/logos/hosts/usask-palaeo.png',
    },
] as const

describe('calendarHostLabel', () => {
    it('uses the host string when one is set', () => {
        expect(calendarHostLabel({ host: 'Royal Alberta Museum' })).toBe(
            'Royal Alberta Museum'
        )
    })

    it('uses APS when the host is missing or blank', () => {
        expect(calendarHostLabel({})).toBe(APS_HOST_NAME)
        expect(calendarHostLabel({ host: '   ' })).toBe(APS_HOST_NAME)
        expect(calendarHostLabel({ host: APS_HOST_NAME })).toBe(APS_HOST_NAME)
    })
})

describe('getHostLogoLocation', () => {
    it('points wordmark hosts at the picture-only file', () => {
        for (const { host, file } of pictureHosts) {
            expect(getHostLogoLocation({ host })).toBe(file)
        }
    })

    it('keeps the APS seal and returns nothing for an unknown host', () => {
        expect(getHostLogoLocation({})).toBe('/logos/aps-logo.gif')
        expect(getHostLogoLocation({ host: APS_HOST_NAME })).toBe(
            '/logos/aps-logo.gif'
        )
        expect(
            getHostLogoLocation({
                host: "Devil's Coulee Dinosaur Heritage Museum & Legend Art Gallery",
            })
        ).toBe('')
    })
})

describe('getHostLogoFit', () => {
    it('uses the square fit for marks that already fit the box', () => {
        for (const host of [
            APS_HOST_NAME,
            'University of Alberta Palaeontological Society',
            'University of Saskatchewan Palaeobiology Club',
            'Royal Tyrrell Museum of Palaeontology',
            'Royal Tyrrell Museum',
            'Philip J. Currie Dinosaur Museum',
            "Devil's Coulee Dinosaur Heritage Museum",
            'Tumbler Ridge Museum',
        ]) {
            expect(getHostLogoFit({ host })).toBe('square')
        }
    })

    it('treats a missing host as the APS square mark', () => {
        expect(getHostLogoFit({})).toBe('square')
    })

    it('keeps the RAM mammoth wide so it is not squeezed into the square', () => {
        expect(getHostLogoFit({ host: 'Royal Alberta Museum' })).toBe('wide')
    })

    it('falls back to square for a host without a logo', () => {
        expect(getHostLogoFit({ host: 'Some Unknown Host' })).toBe('square')
        expect(getHostLogoLocation({ host: 'Some Unknown Host' })).toBe('')
    })
})

describe('host logo contrast on the tan external chip', () => {
    it('treats a near-white mark as invisible and a dark mark as visible', () => {
        expect(markIsVisibleFromOpaqueLuminances(Array(100).fill(0.98))).toBe(
            false
        )
        expect(markIsVisibleFromOpaqueLuminances(Array(100).fill(0.05))).toBe(
            true
        )
    })

    it('accepts every mapped host logo and rejects a wide wordmark strip', async () => {
        const hosts = [
            APS_HOST_NAME,
            'University of Alberta Palaeontological Society',
            'University of Saskatchewan Palaeobiology Club',
            'Royal Tyrrell Museum of Palaeontology',
            'Royal Tyrrell Museum',
            'Philip J. Currie Dinosaur Museum',
            'Royal Alberta Museum',
            "Devil's Coulee Dinosaur Heritage Museum",
            'Tumbler Ridge Museum',
        ]
        const seen = new Set<string>()
        for (const host of hosts) {
            const sitePath = getHostLogoLocation({ host })
            expect(sitePath).not.toBe('')
            if (seen.has(sitePath)) {
                continue
            }
            seen.add(sitePath)
            const absolute = path.join(publicRoot, sitePath.replace(/^\//, ''))
            expect(await hostLogoMarkIsVisibleOnExternalChip(absolute)).toBe(
                true
            )
        }

        for (const { file } of pictureHosts) {
            if (
                file.endsWith('uofa-palaeo.png') ||
                file.endsWith('usask-palaeo.png')
            ) {
                continue
            }
            const absolute = path.join(publicRoot, file.replace(/^\//, ''))
            const meta = await sharp(absolute).metadata()
            const width = meta.width ?? 0
            const height = meta.height ?? 1
            expect(width / height).toBeLessThan(3)
        }

        const wordmark = path.join(publicRoot, 'logos/pjcdm-logo.svg')
        const wordmarkMeta = await sharp(wordmark).metadata()
        const wordmarkWidth = wordmarkMeta.width ?? 0
        const wordmarkHeight = wordmarkMeta.height ?? 1
        expect(wordmarkWidth / wordmarkHeight).toBeGreaterThanOrEqual(3)
    })

    it('keeps the RAM mammoth wider than the chopped crop and drops the university fields', async () => {
        const mammoth = path.join(publicRoot, 'logos/hosts/ram-mammoth.png')
        const mammothMeta = await sharp(mammoth).metadata()
        const mammothWidth = mammothMeta.width ?? 0
        const mammothHeight = mammothMeta.height ?? 1
        expect(mammothWidth / mammothHeight).toBeGreaterThan(1.45)

        for (const file of [
            '/logos/hosts/uofa-palaeo.png',
            '/logos/hosts/usask-palaeo.png',
        ]) {
            const { data, info } = await sharp(
                path.join(publicRoot, file.replace(/^\//, ''))
            )
                .ensureAlpha()
                .raw()
                .toBuffer({ resolveWithObject: true })
            let transparent = 0
            for (let index = 3; index < data.length; index += 4) {
                if (data[index] < 16) {
                    transparent += 1
                }
            }
            const pixels = info.width * info.height
            expect(transparent / pixels).toBeGreaterThan(0.05)
        }
    })
})
