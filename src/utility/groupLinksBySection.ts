import { LINK_SECTIONS, type LinkSection } from './linkSections'

export type LinkEntryForGrouping = {
    id: string
    data: {
        title: string
        url: string
        description?: string
        section: LinkSection
        order: number
    }
}

export type GroupedLinks<T extends LinkEntryForGrouping> = {
    section: LinkSection
    links: T[]
}

export function groupLinksBySection<T extends LinkEntryForGrouping>(
    links: T[]
): Array<GroupedLinks<T>> {
    return LINK_SECTIONS.flatMap((section) => {
        const sectionLinks = links
            .filter((link) => link.data.section === section)
            .sort((a, b) => a.data.order - b.data.order)

        if (sectionLinks.length === 0) {
            return []
        }

        return [{ section, links: sectionLinks }]
    })
}
