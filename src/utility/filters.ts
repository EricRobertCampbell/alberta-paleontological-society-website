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
    'University of Alberta Palaeontological Society': '/logos/UofAPS_logo.jpg',
    'University of Saskatchewan Palaeobiology Club':
        '/logos/usask_pbio_logo.jpg',
    'Royal Tyrrell Museum of Palaeontology': '/logos/rtmp_logo.jpg',
    'Royal Tyrrell Museum': '/logos/rtmp_logo.jpg',
    'Philip J. Currie Dinosaur Museum': '/logos/pjcdm-logo.svg',
    'Royal Alberta Museum': '/logos/ram_logo.png',
    "Devil's Coulee Dinosaur Heritage Museum": '/logos/devils_coulee_logo.png',
    'Tumbler Ridge Museum': '/logos/tumbler-ridge-museum.png',
}

export type HostLogoFit = 'square' | 'icon' | 'wide'

/**
 * Wordmarks that are not square need their own treatment where a logo is shown in a
 * small, roughly square box (calendar chips, event cards). `icon` crops to the square
 * icon at the left of the file (the text beside it is unreadable that small); `wide`
 * keeps the whole mark.
 */
const HOST_LOGO_FIT_MAP: Record<string, HostLogoFit> = {
    '/logos/pjcdm-logo.svg': 'icon',
    '/logos/devils_coulee_logo.png': 'icon',
    '/logos/ram_logo.png': 'wide',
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
