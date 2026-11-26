import './style.css'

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

    <section class="weather-card" aria-label="Informações do clima">
      <aside class="weather-sidebar" aria-label="Dados principais do clima">
        <div id="sidebar-data" class="sidebar-data"></div>
      </aside>

      <section class="weather-details" aria-label="Detalhes do clima">
        <div id="details-data" class="details-data"></div>
        <div class="empty-state" role="status">
          <div class="empty-state-icon" aria-hidden="true">☀️</div>
          <p>Pesquise uma cidade para ver o clima</p>
        </div>
      </section>
    </section>
  </main>
`
