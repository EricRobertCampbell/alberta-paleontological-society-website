/**
 * Configuration for site-wide optimized image generation.
 */

/** Site-path prefixes treated as QR codes (scannability over photo budgets). */
export const QR_PATH_HINTS = [
	'/interstitial/',
	'qr_code',
	'qr-code',
]

/** Site-path prefixes treated as logos/icons. */
export const LOGO_PATH_HINTS = ['/logos/', '/socials/']

/**
 * Relative directories under public/ to skip entirely as sources.
 */
export const SKIP_DIR_PREFIXES = ['_opt']
