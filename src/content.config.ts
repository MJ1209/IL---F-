import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file, glob } from 'astro/loaders';

/** One Markdown file per facial. The body is the full description. */
const facials = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/facials' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      order: z.number(),
      price: z.number(),
      /** Who it is for, in a few words. */
      for: z.string(),
      /** Phrase used in the booking sentence: "…for {concern}". */
      concern: z.string(),
      summary: z.string(),
      includes: z.array(z.string()),
      image: image(),
      imageAlt: z.string(),
      imagePosition: z.string().default('50% 50%'),
      persona: z.object({ name: z.string(), line: z.string() }),
      /** Optional before and after pair for the comparison slider. */
      result: z
        .object({
          before: image(),
          after: image(),
          alt: z.string(),
          caption: z.string(),
        })
        .optional(),
    }),
});

/** Skin notes: short articles. */
const journal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/journal' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      /** Position in the list, lowest first. */
      order: z.number(),
      image: image(),
      imageAlt: z.string(),
      imagePosition: z.string().default('50% 50%'),
      /** Facial ids this note relates to. */
      related: z.array(z.string()).default([]),
    }),
});

const reviews = defineCollection({
  loader: file('./src/content/reviews.json'),
  schema: z.object({
    name: z.string(),
    date: z.coerce.date(),
    text: z.string(),
    facial: z.string().optional(),
  }),
});

export const collections = { facials, journal, reviews };
