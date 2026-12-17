export interface InfoPageContent {
  slug: 'shipping-returns' | 'privacy' | 'terms'
  title: string
  description: string
  updated: string
  sections: { heading: string; body: string[] }[]
}

const DEMO_NOTE =
  'NOIRÉ is a portfolio demonstration by Pixelora Studio. This page shows how policy content is presented; it is placeholder text, not a binding legal document.'

export const INFO_PAGES: Record<InfoPageContent['slug'], InfoPageContent> = {
  'shipping-returns': {
    slug: 'shipping-returns',
    title: 'Shipping & Returns',
    description: 'Delivery options, timelines and our returns policy for NOIRÉ fragrances.',
    updated: 'December 2026',
    sections: [
      { heading: 'About this page', body: [DEMO_NOTE] },
      { heading: 'Delivery', body: ['Complimentary standard delivery on orders over $250. Standard delivery (3–5 business days) is $15; express delivery (1–2 business days) is $35.', 'Every order is hand-wrapped in our signature black box with a gold-foiled seal.'] },
      { heading: 'Returns', body: ['Unopened fragrances may be returned within 30 days of delivery for a full refund.', 'For hygiene reasons, opened fragrances cannot be returned unless faulty.'] },
      { heading: 'Damaged items', body: ['If your parcel arrives damaged, contact our concierge within 48 hours with a photograph and we will arrange a replacement.'] },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    description: 'How the NOIRÉ demo boutique handles information.',
    updated: 'December 2026',
    sections: [
      { heading: 'About this page', body: [DEMO_NOTE] },
      { heading: 'What this demo stores', body: ['Your shopping bag and wishlist are saved only in your own browser (localStorage) so they survive a page refresh. Nothing is sent to a server.', 'Checkout, newsletter and contact forms are not connected to a backend in this demo. No payment card information is ever requested or collected.'] },
      { heading: 'Clearing your data', body: ['You can clear your bag and wishlist at any time by emptying them, or by clearing site data in your browser settings.'] },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    description: 'Terms of use for the NOIRÉ demo boutique.',
    updated: 'December 2026',
    sections: [
      { heading: 'About this page', body: [DEMO_NOTE] },
      { heading: 'Demonstration store', body: ['Products, prices and reviews shown are illustrative. Orders placed through the demo checkout are not processed, charged or shipped.'] },
      { heading: 'Intellectual property', body: ['The NOIRÉ name, bottle designs and imagery are original works created for this portfolio project.'] },
    ],
  },
}
