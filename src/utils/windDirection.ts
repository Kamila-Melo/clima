export function windDirection(degrees: number): 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SO' | 'O' | 'NO' {
  if (!Number.isFinite(degrees)) {
    return 'N'
  }

  const normalized = ((degrees % 360) + 360) % 360

  if (normalized >= 337.5 || normalized < 22.5) return 'N'
  if (normalized < 67.5) return 'NE'
  if (normalized < 112.5) return 'E'
  if (normalized < 157.5) return 'SE'
  if (normalized < 202.5) return 'S'
  if (normalized < 247.5) return 'SO'
  if (normalized < 292.5) return 'O'
  return 'NO'
}
