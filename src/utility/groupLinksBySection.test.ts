import { describe, expect, it } from 'vitest'
import { groupLinksBySection } from './groupLinksBySection'
import { LINK_SECTIONS } from './linkSections'

type LinkEntry = {
    id: string
    data: {
        title: string
        url: string
        description?: string
        section: (typeof LINK_SECTIONS)[number]
        order: number
    }
}

describe('groupLinksBySection', () => {
    it('orders sections using LINK_SECTIONS and sorts links by order within a section', () => {
        const links: LinkEntry[] = [
            {
                id: 'books-a',
                data: {
                    title: 'Books A',
                    url: 'https://example.com/a',
                    section: 'Books',
                    order: 2,
                },
            },
            {
                id: 'tourism-b',
                data: {
                    title: 'Tourism B',
                    url: 'https://example.com/b',
                    section: 'Alberta and Tourism',
                    order: 2,
                },
            },
            {
                id: 'tourism-a',
                data: {
                    title: 'Tourism A',
                    url: 'https://example.com/c',
                    description: 'A short note',
                    section: 'Alberta and Tourism',
                    order: 1,
                },
            },
            {
                id: 'books-b',
                data: {
                    title: 'Books B',
                    url: 'https://example.com/d',
                    section: 'Books',
                    order: 1,
                },
            },
        ]

        const grouped = groupLinksBySection(links)

        expect(grouped.map((group) => group.section)).toEqual([
            'Alberta and Tourism',
            'Books',
        ])
        expect(grouped[0].links.map((link) => link.id)).toEqual([
            'tourism-a',
            'tourism-b',
        ])
        expect(grouped[0].links[0].data.description).toBe('A short note')
        expect(grouped[1].links.map((link) => link.id)).toEqual([
            'books-b',
            'books-a',
        ])
    })

    it('omits sections that have no links', () => {
        const links: LinkEntry[] = [
            {
                id: 'grants-1',
                data: {
                    title: 'Grant',
                    url: 'https://example.com/grant',
                    section: 'Grants for students in Palaeontology',
                    order: 1,
                },
            },
        ]

        const grouped = groupLinksBySection(links)

        expect(grouped).toHaveLength(1)
        expect(grouped[0].section).toBe(
            'Grants for students in Palaeontology'
        )
        expect(
            LINK_SECTIONS.filter(
                (section) => !grouped.some((group) => group.section === section)
            )
        ).toHaveLength(LINK_SECTIONS.length - 1)
    })
})
