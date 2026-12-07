import { defineCollection, reference } from 'astro:content'
import { z } from 'astro/zod'
import { file, glob } from 'astro/loaders'
import { isRegistrationDeadline } from './utility/registrationDeadlineValidation'
import { LINK_SECTIONS } from './utility/linkSections'
import { isHttpOrHttpsUrl } from './utility/isHttpOrHttpsUrl'
import { isSiteRootPath } from './utility/picturesSlideshow'

/*
 * Events
 */
const EVENT_TYPES = [
    'Monthly Meeting',
    'Symposium',
    'Field Trip',
    'Special Joint Meeting of the APS and the CSPG BASS Division',
    'Fossil Sorting',
    'External', // e.g. an event hosted by another organization that the APS is promoting
] as const
const isoDateString = z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid ISO date string',
})

const eventSchema = z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    location: z.string().optional(),
    start: isoDateString.optional(),
    end: isoDateString.optional(),
    // @deprecated - use only when an event has a date but no time
    startDate: z.string().optional(),
    // @deprecated - use only when an event has a date but no time
    endDate: z.string().optional(),
    registrationDeadline: z
        .string()
        .refine(isRegistrationDeadline, {
            message:
                'Registration deadline must be YYYY-MM-DD or a datetime with a timezone or offset',
        })
        .optional(),
    image: z
        .object({
            src: z.string(),
            alt: z.string(),
            attribution: z.string().optional(),
        })
        .optional(),
    type: z.enum(EVENT_TYPES),
    host: z.string().optional(), // the host of the event, e.g. "Alberta Palaeontological Society". Only include this if host is not the APS.
    detailsLink: z.string().optional(), // a link to more details about the event, e.g. a Google Calendar event or a Facebook event
    talks: z.array(reference('talks')).optional(), // optional list of talks associated with the event
})

const eventCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{md,mdx}',
        base: './src/content/events',
    }),
    schema: eventSchema,
})

export type EventFrontmatter = z.infer<typeof eventSchema>

/*
 * Talks
 */
const talkSchema = z.object({
    title: z.string().optional(),
    speaker: z.string().optional(),
    youtubeLink: z.string().optional(), // YouTube URL (e.g. https://www.youtube.com/watch?v=VIDEO_ID or https://youtu.be/VIDEO_ID)
    /** Public URL path to a PDF abstract/handout (e.g. /presentationAbstracts/2026/speaker.pdf) */
    abstractPdf: z.string().optional(),
    /** When true, a short note is shown that the speaker is presenting remotely */
    presentingRemotely: z.boolean().optional(),
})

const talkCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{md,mdx}',
        base: './src/content/talks',
    }),
    schema: talkSchema,
})

export type TalkFrontmatter = z.infer<typeof talkSchema>

/*
 * Disclaimers / Privacy Policy
 */
const disclaimersSchema = z.object({
    title: z.string(),
    id: z.string(),
    index: z.number(),
})

const disclaimersCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{md,mdx}',
        base: './src/content/disclaimers',
    }),
    schema: disclaimersSchema,
})

export type DisclaimersFrontmatter = z.infer<typeof disclaimersSchema>

/*
 * Bulletins and bulletin volumes
 */
// information about a single bulletin
const bulletinsSchema = z.object({
    volume: reference('bulletinVolumes'),
    month: z.string(), // really should be an enum of months
    number: z.number(),
    location: z.string(), // the location for the pdf
})
const bulletinsCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{yml,yaml}',
        base: './src/content/bulletins',
    }),
    schema: bulletinsSchema,
})

// information about a bulletin volume (basically, one year's worth of bulletins)
const bulletinVolumesSchema = z.object({
    number: z.number(),
    year: z.number(),
})
const bulletinVolumesCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{yml,yaml}',
        base: './src/content/bulletinVolumes',
    }),
    schema: bulletinVolumesSchema,
})

const faqsSchema = z.object({
    question: z.string(),
    order: z.number(),
})
const faqsCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{md,mdx}',
        base: './src/content/faqs',
    }),
    schema: faqsSchema,
})

const announcementSchema = z.object({
    title: z.string(),
    startDate: z.string(),
    endDate: z.string(),
})
const announcementCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{md,mdx}',
        base: './src/content/announcements',
    }),
    schema: announcementSchema,
})
export type AnnouncementFrontmatter = z.infer<typeof announcementSchema>

// New collections - separate images and specimens
const fossilSortingImageSchema = z.object({
    id: z.string(),
    src: z.string(),
    thumbnailSrc: z.string(),
    description: z.string(),
    credit: z.string(),
})

const fossilSortingSpecimenSchema = z.object({
    id: z.string(),
    date: isoDateString,
    description: z.string(),
    finderCredit: z.string(),
    tags: z.array(z.string()).default([]),
    images: z.array(reference('fossilSortingImages')), // Array of references to images
})

const fossilSortingImagesCollection = defineCollection({
    loader: file('src/content/fossilSortingSpecimens/images.json'),
    schema: fossilSortingImageSchema,
})

const fossilSortingSpecimensCollection = defineCollection({
    loader: file('src/content/fossilSortingSpecimens/specimens.json'),
    schema: fossilSortingSpecimenSchema,
})

export type FossilSortingImage = z.infer<typeof fossilSortingImageSchema>
export type FossilSortingSpecimen = z.infer<typeof fossilSortingSpecimenSchema>

const fossilSortingJarTypeSchema = z.enum(['sorted', 'unsorted'])
const fossilSortingJarSchema = z.object({
    id: z.string().optional(),
    type: fossilSortingJarTypeSchema.default('sorted'),
    initialWeightGrams: z.number().optional(),
    finalWeightGrams: z.number().optional(),
})

export type FossilSortingJarType = z.infer<typeof fossilSortingJarTypeSchema>
export type FossilSortingJar = z.infer<typeof fossilSortingJarSchema>

const FossilCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{yml,yaml}',
        base: './src/content/fossils',
    }),
    schema: z.object({
        // NB the accession number is the id (name of the file) - it will appear as the id
        description: z.string(), // a description of the fossil
        identification: z.string().optional(), // the identification of the fossil
        formation: z.string().optional(), // the formation the fossil was found in
        timespan: z.string().optional(), // the timespan the fossil is from
        locality: z.string().optional(), // the locality the fossil was found in
        threeDScans: z
            .array(
                z.object({
                    filename: z.string(),
                    attribution: z.string(),
                })
            )
            .optional(),
    }),
})

const FossilSortingDataCollection = defineCollection({
    loader: file('src/content/fossilSortingData/fossilSortingData.json'),
    schema: z.object({
        date: z.string(), // a string representing the date
        jars: z.array(
            // information on each individual jar. Only unsorted jars count toward sorted-grams totals (see getSessionGramsSorted).
            fossilSortingJarSchema
        ),
        sessionDurationMinutes: z.number().optional(), // the total duration of the session
        totalPeople: z.number().optional(), // total people who were sorting
        totalTakenBeforeMeasurement: z.number().optional(), // Number of people who took a bunch of the matrix before I got to measure the jars
        notes: z.string().optional(), // any additional notes about this session
    }),
})

/*
 * Fossil Friday
 */
const fossilFridayImageSchema = z.object({
    src: z.string(), // path to the image
    credit: z.string(), // credit/attribution for the image
    description: z.string(), // caption / visible description of the image
    alt: z.string(), // concise alternative text for the image (screen readers, etc.)
})

const fossilFridaySchema = z.object({
    title: z.string().optional(), // optional title for the Fossil Friday post
    date: isoDateString, // date when the Fossil Friday was posted
    images: z.array(fossilFridayImageSchema), // list of images with credits and descriptions
})

const fossilFridayCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{md,mdx}',
        base: './src/content/fossilFriday',
    }),
    schema: fossilFridaySchema,
})

export type FossilFridayFrontmatter = z.infer<typeof fossilFridaySchema>
export type FossilFridayImage = z.infer<typeof fossilFridayImageSchema>

/*
 * External resource links (Resources → Links)
 */
const linksSchema = z.object({
    title: z.string(),
    url: z.string().refine(isHttpOrHttpsUrl, {
        message: 'URL must be an http or https address',
    }),
    description: z.string().optional(),
    section: z.enum(LINK_SECTIONS),
    order: z.number(),
})

const linksCollection = defineCollection({
    loader: glob({
        pattern: '**/*.{yml,yaml}',
        base: './src/content/links',
    }),
    schema: linksSchema,
})

export type LinksFrontmatter = z.infer<typeof linksSchema>

/*
 * Field trip pictures (slideshow sets)
 */
const siteRootPath = z.string().refine(isSiteRootPath, {
    message: 'Must be a site-root path starting with /',
})

const fieldTripPictureSlideSchema = z.object({
    src: siteRootPath,
    alt: z.string().min(1),
    caption: z.string().optional(),
    credit: z.string().optional(),
    thumbnailSrc: siteRootPath.optional(),
})

const fieldTripPictureSetSchema = z.object({
    id: z.string(),
    title: z.string(),
    year: z.number(),
    order: z.number().optional(),
    pictures: z.array(fieldTripPictureSlideSchema),
})

const fieldTripPicturesCollection = defineCollection({
    loader: file('src/content/fieldTripPictures/sets.json'),
    schema: fieldTripPictureSetSchema,
})

export type FieldTripPictureSlide = z.infer<typeof fieldTripPictureSlideSchema>
export type FieldTripPictureSet = z.infer<typeof fieldTripPictureSetSchema>

export const collections = {
    events: eventCollection,
    talks: talkCollection,
    disclaimers: disclaimersCollection,
    bulletins: bulletinsCollection,
    bulletinVolumes: bulletinVolumesCollection,
    faqs: faqsCollection,
    announcements: announcementCollection,
    fossilSortingImages: fossilSortingImagesCollection,
    fossilSortingSpecimens: fossilSortingSpecimensCollection,
    fossils: FossilCollection,
    fossilSortingData: FossilSortingDataCollection,
    fossilFriday: fossilFridayCollection,
    links: linksCollection,
    fieldTripPictures: fieldTripPicturesCollection,
}
