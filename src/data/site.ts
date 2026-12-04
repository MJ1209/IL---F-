/** Business details used across the site. Change them here, once. */
export const site = {
  name: 'ILÉ IFÉ',
  /** Full Yoruba spelling, used where the name is introduced. */
  nameFull: 'ILÉ ÌFẸ́',
  pronunciation: 'ee-leh ee-feh',
  meaning: 'The House of Love',
  tagline: 'Restorative skin care, delivered with intention.',
  description:
    'A calm, intimate space for restorative skin care in South London. Glow, Clarity, Balance and Collagen facials with Princess Adeyemi.',
  founder: 'Princess Adeyemi',
  area: 'South London',
  location: 'Elephant & Castle, South London',
  /** The online booking and consent system. Also hosts the booking terms. */
  bookingUrl: 'https://ileife.facesconsent.com/',
  termsUrl: 'https://ileife.facesconsent.com/',
  instagram: 'https://www.instagram.com/ileifebeauty/',
  instagramHandle: '@ileifebeauty',
  locale: 'en-GB',
} as const;

/** Main navigation, in order. */
export const nav = [
  { href: '/facials/', label: 'Facials' },
  { href: '/skin-persona/', label: 'Skin persona' },
  { href: '/about/', label: 'About' },
  { href: '/first-visit/', label: 'Your visit' },
  { href: '/journal/', label: 'Skin notes' },
] as const;

export const formatPrice = (pounds: number) => `£${pounds}`;

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
