import { Link } from 'react-router'

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="label text-stone">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2">
            {item.to ? (
              <Link to={item.to} className="transition-colors hover:text-gold-light">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ivory">{item.label}</span>
            )}
            {i < items.length - 1 && <span aria-hidden="true" className="text-gold/60">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
