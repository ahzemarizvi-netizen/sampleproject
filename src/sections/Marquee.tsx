const WORDS = ['Extrait de Parfum', 'Rare Materials', 'Hand-finished Glass', 'Eight-week Maceration', 'Gold-leaf Silkscreen', 'Complimentary Delivery over $250']

export function Marquee() {
  const row = [...WORDS, ...WORDS]
  return (
    <div className="relative overflow-hidden border-y border-line py-5" aria-label="House signatures">
      <ul className="flex w-max motion-safe:animate-[marquee_48s_linear_infinite] motion-reduce:flex-wrap">
        {row.map((w, i) => (
          <li key={i} className="flex items-center" aria-hidden={i >= WORDS.length ? 'true' : undefined}>
            <span className="px-8 font-serif text-xl whitespace-nowrap text-ivory/80 italic">{w}</span>
            <span className="text-gold" aria-hidden="true">✦</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
