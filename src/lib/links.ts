/* External destinations. Maps opens with stored coordinates when we have them
   and falls back to an address query — the app never tries to be a map. */

export function mapsUrl(label: string, coords?: { lat: number; lng: number }): string {
  if (coords) return `https://maps.apple.com/?ll=${coords.lat},${coords.lng}&q=${encodeURIComponent(label)}`
  return `https://maps.apple.com/?q=${encodeURIComponent(label)}`
}

/** "18 Bayberry Ln, Wellfleet MA" → "Wellfleet". */
export function townOf(address: string): string | undefined {
  return address.split(',')[1]?.trim().replace(/\s+[A-Z]{2}$/, '')
}

export function telUrl(phone: string): string {
  return `tel:${phone.replace(/\s+/g, '')}`
}

/** Trims a URL down to the host for display on a link row. */
export function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}
