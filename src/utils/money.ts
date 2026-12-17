const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 })

/** Formats integer cents as USD. */
export const formatPrice = (cents: number) => usd.format(cents / 100)
