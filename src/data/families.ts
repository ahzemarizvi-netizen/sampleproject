import type { FragranceFamily } from '@/types'

export interface FamilyInfo {
  id: FragranceFamily
  label: string
  description: string
  keyNotes: string[]
}

export const FAMILIES: FamilyInfo[] = [
  { id: 'woody', label: 'Woody', description: 'Dry cedar, smoked oud and creamy sandalwood. Grounded, warm and enduring.', keyNotes: ['Oud', 'Cedar', 'Sandalwood', 'Vetiver'] },
  { id: 'floral', label: 'Floral', description: 'Night-blooming petals with depth — rose, jasmine and tuberose rendered in shadow.', keyNotes: ['Rose', 'Jasmine', 'Tuberose', 'Iris'] },
  { id: 'oriental', label: 'Oriental', description: 'Resins, amber and vanilla. Opulent trails that linger long after you leave.', keyNotes: ['Amber', 'Vanilla', 'Benzoin', 'Labdanum'] },
  { id: 'fresh', label: 'Fresh', description: 'Mineral air, green stems and clean musks. Luminous yet quietly sophisticated.', keyNotes: ['Sea salt', 'Fig leaf', 'White musk', 'Petitgrain'] },
  { id: 'citrus', label: 'Citrus', description: 'Sun-struck bergamot, neroli and mandarin — bright openings with a polished finish.', keyNotes: ['Bergamot', 'Neroli', 'Mandarin', 'Yuzu'] },
  { id: 'spicy', label: 'Spicy', description: 'Saffron, pink pepper and cardamom. A warm, magnetic spark at the heart.', keyNotes: ['Saffron', 'Pink pepper', 'Cardamom', 'Clove'] },
]

export const FAMILY_LABEL: Record<FragranceFamily, string> = Object.fromEntries(
  FAMILIES.map((f) => [f.id, f.label]),
) as Record<FragranceFamily, string>
