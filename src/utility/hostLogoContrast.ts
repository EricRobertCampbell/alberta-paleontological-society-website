import sharp from 'sharp'

const NEAR_WHITE_LUMINANCE = 0.85
const DARKEST_SAMPLE = 0.05
const MIN_OPAQUE_ALPHA = 16

/**
 * A mark is visible on the light tan external chip when some of its darkest
 * opaque pixels are not near-white. A white field with dark drawing passes.
 * Artwork that is entirely near-white does not.
 */
export async function hostLogoMarkIsVisibleOnExternalChip(
    absolutePath: string
): Promise<boolean> {
    const { data } = await sharp(absolutePath)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })
    const luminances: number[] = []
    for (let index = 0; index < data.length; index += 4) {
        if (data[index + 3] < MIN_OPAQUE_ALPHA) {
            continue
        }
        luminances.push(
            relativeLuminance(data[index], data[index + 1], data[index + 2])
        )
    }
    return markIsVisibleFromOpaqueLuminances(luminances)
}

export function markIsVisibleFromOpaqueLuminances(
    luminances: number[]
): boolean {
    if (luminances.length === 0) {
        return false
    }
    const sorted = [...luminances].sort((left, right) => left - right)
    const index = Math.min(
        sorted.length - 1,
        Math.floor(sorted.length * DARKEST_SAMPLE)
    )
    return sorted[index] < NEAR_WHITE_LUMINANCE
}

function relativeLuminance(red: number, green: number, blue: number): number {
    const channel = (value: number) => {
        const scaled = value / 255
        return scaled <= 0.04045
            ? scaled / 12.92
            : ((scaled + 0.055) / 1.055) ** 2.4
    }
    return (
        0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue)
    )
}
