import type {
  CombinedWeatherData,
  GeocodingResult,
  GeocodingResponse,
  WeatherResult,
} from '../types/weather'

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

export async function searchCity(cityName: string): Promise<GeocodingResult | null> {
  if (typeof cityName !== 'string' || cityName.trim() === '') {
    return null
  }

  const params = new URLSearchParams({
    name: cityName.trim(),
    count: '1',
    language: 'pt',
    format: 'json',
  })

  try {
    const response = await fetch(`${GEOCODING_URL}?${params}`)
    if (!response.ok) {
      return null
    }

    const data: unknown = await response.json()
    if (!isGeocodingResponse(data)) {
      return null
    }

    const result = data.results?.[0]
    if (
      !result ||
      typeof result.name !== 'string' ||
      typeof result.latitude !== 'number' ||
      typeof result.longitude !== 'number' ||
      typeof result.country_code !== 'string' ||
      typeof result.timezone !== 'string'
    ) {
      return null
    }

    return {
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      country_code: result.country_code,
      timezone: result.timezone,
    }
  } catch {
    return null
  }
}

function isGeocodingResponse(value: unknown): value is GeocodingResponse {
  return typeof value === 'object' && value !== null
}

export async function getWeather(
  latitude: number,
  longitude: number,
  timezone: string,
): Promise<WeatherResult | null> {
  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90 ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180 ||
    typeof timezone !== 'string' ||
    timezone.trim() === ''
  ) {
    return null
  }

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'precipitation_probability,temperature_2m,relative_humidity_2m,apparent_temperature,is_day,wind_speed_10m,wind_direction_10m,precipitation,weather_code',
    timezone: timezone.trim(),
  })

  try {
    const response = await fetch(`${FORECAST_URL}?${params}`)
    if (!response.ok) {
      return null
    }

    const data: unknown = await response.json()
    if (!isWeatherResponse(data)) {
      return null
    }

    const current = data.current
    if (
      !current ||
      typeof current.precipitation_probability !== 'number' ||
      typeof current.temperature_2m !== 'number' ||
      typeof current.relative_humidity_2m !== 'number' ||
      typeof current.apparent_temperature !== 'number' ||
      typeof current.is_day !== 'number' ||
      typeof current.wind_speed_10m !== 'number' ||
      typeof current.wind_direction_10m !== 'number'
    ) {
      return null
    }

    if (!data.current_units || typeof data.current_units !== 'object') {
      return null
    }

    return {
      current,
      current_units: data.current_units,
    }
  } catch {
    return null
  }
}

function isWeatherResponse(value: unknown): value is {
  current?: WeatherResult['current']
  current_units?: WeatherResult['current_units']
} {
  return typeof value === 'object' && value !== null
}

export async function searchWeather(
  cityName: string,
): Promise<CombinedWeatherData | null> {
  const geocoding = await searchCity(cityName)
  if (!geocoding) {
    return null
  }

  const weather = await getWeather(
    geocoding.latitude,
    geocoding.longitude,
    geocoding.timezone,
  )
  if (!weather) {
    return null
  }

  return {
    geocoding,
    weather,
  }
}
