import { getCollection } from 'astro:content';

export const getFacials = async () =>
  (await getCollection('facials')).sort((a, b) => a.data.order - b.data.order);

export const getNotes = async () =>
  (await getCollection('journal')).sort((a, b) => a.data.order - b.data.order);

/** Newest first. */
export const getReviews = async () =>
  (await getCollection('reviews')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
