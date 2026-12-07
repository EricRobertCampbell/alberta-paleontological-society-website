export const LINK_SECTIONS = [
    'Alberta and Tourism',
    'Alberta Museums, Parks, Universities, and Organizations',
    'Amateur and Professional Palaeontology Links and Society Listings',
    'General Paleontology, Science, and Museums',
    'Fossil Classification, Identification, and Programmes',
    'Grants for students in Palaeontology',
    'Books',
] as const

export type LinkSection = (typeof LINK_SECTIONS)[number]
