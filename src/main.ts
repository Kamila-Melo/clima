import './style.css'
import { searchWeather } from './services/openMeteo'
import { weatherCode } from './utils/weatherCode'
import { windDirection } from './utils/windDirection'
import sunIconUrl from './assets/sun.svg'
import moonIconUrl from './assets/moon.svg'
import type { CombinedWeatherData } from './types/weather'

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Elemento raiz da aplicação não encontrado')
}

app.innerHTML = `
  <main class="weather-app" aria-label="Aplicação de consulta do clima">
    <form class="search-area" role="search" aria-label="Buscar cidade">
      <label class="sr-only" for="city-input">Nome da cidade</label>
      <input
        id="city-input"
        class="search-input"
        name="city"
        type="search"
        placeholder="Digite o nome da cidade"
        autocomplete="off"
      />
      <button class="search-button" type="submit">Buscar</button>
    </form>

    <section class="weather-card" data-state="empty" aria-label="Informações do clima" aria-busy="false">
      <aside class="weather-sidebar" aria-label="Dados principais do clima">
        <div id="sidebar-data" class="sidebar-data"></div>
      </aside>

      <section class="weather-details" aria-label="Detalhes do clima">
        <div id="details-data" class="details-data"></div>
        <div class="loading-state" role="status" aria-live="polite" hidden>
          <span class="loading-spinner" aria-hidden="true"></span>
          <p>Buscando clima...</p>
        </div>
        <div class="empty-state" role="status">
          <div class="empty-state-icon" aria-hidden="true">☀️</div>
          <p>Pesquise uma cidade para ver o clima</p>
        </div>
      </section>
    </section>
  </main>
`

type UiState = 'empty' | 'loading' | 'result'

const form = document.querySelector<HTMLFormElement>('.search-area')
const input = document.querySelector<HTMLInputElement>('#city-input')
const button = document.querySelector<HTMLButtonElement>('.search-button')
const weatherCard = document.querySelector<HTMLElement>('.weather-card')
const sidebarData = document.querySelector<HTMLDivElement>('#sidebar-data')
const detailsData = document.querySelector<HTMLDivElement>('#details-data')
const emptyState = document.querySelector<HTMLDivElement>('.empty-state')
const loadingState = document.querySelector<HTMLDivElement>('.loading-state')

if (
  !form ||
  !input ||
  !button ||
  !weatherCard ||
  !sidebarData ||
  !detailsData ||
  !emptyState ||
  !loadingState
) {
  throw new Error('Elementos da interface de clima não encontrados')
}

const cityInput = input
const searchButton = button
const card = weatherCard
const sidebar = sidebarData
const details = detailsData
const emptyView = emptyState
const loadingView = loadingState

let uiState: UiState = 'empty'

function formatCurrentDate(timezone: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: timezone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())
  } catch {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())
  }
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 1,
  }).format(value)
}

function renderWeatherResult(data: CombinedWeatherData): void {
  const current = data.weather.current
  const units = data.weather.current_units
  const isDay = current.is_day === 1
  const condition = weatherCode(current.weather_code ?? -1)
  const cardinal = windDirection(current.wind_direction_10m)
  const windDegrees = formatNumber(current.wind_direction_10m)

  sidebar.innerHTML = `
    <div class="sidebar-result">
      <p class="temperature">${formatNumber(current.temperature_2m)}${units.temperature_2m ?? ''}</p>
      <p class="location">${data.geocoding.name}, ${data.geocoding.country_code}</p>
      <p class="current-date">${formatCurrentDate(data.geocoding.timezone)}</p>
      <p class="day-period">
        <img src="${isDay ? sunIconUrl : moonIconUrl}" alt="" class="day-period-icon" />
        <span>${isDay ? 'Dia' : 'Noite'}</span>
      </p>
      <p class="weather-condition">${condition}</p>
    </div>
  `

  details.innerHTML = `
    <div class="metrics-grid">
      <article class="metric">
        <p class="metric-label">Umidade</p>
        <p class="metric-value">${formatNumber(current.relative_humidity_2m)}${units.relative_humidity_2m ?? ''}</p>
      </article>
      <article class="metric">
        <p class="metric-label">Sensação térmica</p>
        <p class="metric-value">${formatNumber(current.apparent_temperature)}${units.apparent_temperature ?? ''}</p>
      </article>
      <article class="metric">
        <p class="metric-label">Precipitação</p>
        <p class="metric-value">${formatNumber(current.precipitation_probability)}${units.precipitation_probability ?? ''}</p>
      </article>
      <article class="metric">
        <p class="metric-label">Vento</p>
        <p class="metric-value">
          ${formatNumber(current.wind_speed_10m)} ${units.wind_speed_10m ?? ''} · ${windDegrees}° (${cardinal})
        </p>
      </article>
    </div>
  `
}

function setSearchAvailability(available: boolean): void {
  cityInput.disabled = !available
  searchButton.disabled = !available
  searchButton.textContent = available ? 'Buscar' : 'Buscando...'
}

function renderState(nextState: UiState): void {
  uiState = nextState
  card.dataset.state = nextState

  const isLoading = nextState === 'loading'
  const isEmpty = nextState === 'empty'
  const isResult = nextState === 'result'

  card.setAttribute('aria-busy', String(isLoading))
  loadingView.hidden = !isLoading
  emptyView.hidden = !isEmpty

  if (isLoading || isEmpty) {
    sidebar.replaceChildren()
    details.replaceChildren()
  }

  setSearchAvailability(!isLoading)

  if (isResult) {
    loadingView.hidden = true
    emptyView.hidden = true
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  if (uiState === 'loading') {
    return
  }

  const cityName = cityInput.value.trim()
  if (cityName === '') {
    renderState('empty')
    cityInput.focus()
    return
  }

  renderState('loading')

  const weatherData = await searchWeather(cityName).catch(() => null)
  if (weatherData) {
    renderWeatherResult(weatherData)
    renderState('result')
  } else {
    renderState('empty')
  }
})

renderState('empty')
