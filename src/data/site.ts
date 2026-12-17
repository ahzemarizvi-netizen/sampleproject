export const SITE = {
  name: 'NOIRÉ',
  tagline: 'The Art of Leaving an Impression.',
  studio: 'Pixelora Studio',
  url: typeof __SITE_URL__ !== 'undefined' ? __SITE_URL__ : 'https://www.example.com',
  email: 'concierge@noire.example',
}

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Collections', to: '/collections' },
  { label: 'Our Story', to: '/about' },
  { label: 'Discover', to: '/discover' },
  { label: 'Contact', to: '/contact' },
] as const

/** Shipping rules for the demo store (USD cents). */
export const SHIPPING = {
  freeThresholdCents: 25000,
  standardCents: 1500,
  expressCents: 3500,
}

export const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'Pinterest', href: 'https://www.pinterest.com/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/' },
  { label: 'YouTube', href: 'https://www.youtube.com/' },
]
