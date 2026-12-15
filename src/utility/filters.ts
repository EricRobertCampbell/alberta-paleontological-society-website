import { APS_HOST_NAME } from './constants'

/**
 * Filter function to determine if an event is hosted by the Alberta Paleo Society (APS).
 */
export const filterAPSEvents = ({ host }: { host?: string }): boolean => {
    return !host || host === APS_HOST_NAME
}

/**
 * Filter function to determine if an event is not hosted by the Alberta Paleo Society (APS).
 * This is the inverse of `filterAPSEvents`.
 */
export const filterExternalEvents = ({ host }: { host?: string }): boolean => {
    return !filterAPSEvents({ host })
}

const HOST_LOGO_MAP: Record<string, string> = {
    [APS_HOST_NAME]: '/logos/aps-logo.gif',
    'University of Alberta Palaeontological Society':
        '/logos/hosts/uofa-palaeo.png',
    'University of Saskatchewan Palaeobiology Club':
        '/logos/hosts/usask-palaeo.png',
    'Royal Tyrrell Museum of Palaeontology':
        '/logos/hosts/tyrrell-dinosaur.png',
    'Royal Tyrrell Museum': '/logos/hosts/tyrrell-dinosaur.png',
    'Philip J. Currie Dinosaur Museum': '/logos/hosts/pjcdm-troodon.png',
    'Royal Alberta Museum': '/logos/hosts/ram-mammoth.png',
    "Devil's Coulee Dinosaur Heritage Museum":
        '/logos/hosts/devils-coulee-icon.png',
    'Tumbler Ridge Museum': '/logos/tumbler-ridge-museum.png',
}

export type HostLogoFit = 'square' | 'icon' | 'wide'

/**
 * Picture files are already the mark, so they use the square box. The RAM mammoth
 * is wider than that box; `wide` keeps its height and its real proportions.
 */
const HOST_LOGO_FIT_MAP: Record<string, HostLogoFit> = {
    '/logos/hosts/ram-mammoth.png': 'wide',
}

/**
 * Returns how the host's logo should be fitted into a small, roughly square box.
 */
export const getHostLogoFit = ({ host }: { host?: string }): HostLogoFit => {
    return HOST_LOGO_FIT_MAP[getHostLogoLocation({ host })] ?? 'square'
}

/**
 * Returns the logo path for the organization hosting the event, or an empty string if none.
 */
export const getHostLogoLocation = ({ host }: { host?: string }): string => {
    if (!host || host === APS_HOST_NAME) {
        return HOST_LOGO_MAP[APS_HOST_NAME] ?? ''
    }
    return HOST_LOGO_MAP[host] ?? ''
}

/**
 * Name to expose for the calendar chip when the logo cannot be seen.
 * A missing host is an APS event.
 */
export const calendarHostLabel = ({ host }: { host?: string }): string => {
    const trimmed = host?.trim()
    if (!trimmed) {
        return APS_HOST_NAME
    }
    return trimmed
}
