import { Seo } from '@/components/common/Seo'
import { Hero } from '@/sections/Hero'
import { Marquee } from '@/sections/Marquee'
import { SignatureCollection } from '@/sections/SignatureCollection'
import { ProductShowcase } from '@/sections/ProductShowcase'
import { FragranceFinder } from '@/sections/FragranceFinder'
import { BrandStory } from '@/sections/BrandStory'
import { BestSellers } from '@/sections/BestSellers'
import { Reviews } from '@/sections/Reviews'
import { NewsletterSection } from '@/sections/NewsletterSection'

export default function HomePage() {
  return (
    <>
      <Seo title="NOIRÉ" description="NOIRÉ is a luxury maison de parfum. Discover the Signature Collection — NOIRÉ Oud, Golden Elixir, Velvet Noir and Midnight Bloom — in an interactive 3D boutique." />
      <Hero />
      <Marquee />
      <SignatureCollection />
      <ProductShowcase />
      <FragranceFinder />
      <BrandStory />
      <BestSellers />
      <Reviews />
      <NewsletterSection />
    </>
  )
}
