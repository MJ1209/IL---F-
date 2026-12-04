import type { ImageMetadata } from 'astro';

/** Every image in src/assets/images, by file name without extension. */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/images/*.{jpg,webp,png}', { eager: true });

export const images: Record<string, ImageMetadata> = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), mod.default]),
);

export const img = (name: string) => {
  const found = images[name];
  if (!found) throw new Error(`Image not found: src/assets/images/${name}`);
  return found;
};
