# Clima

Aplicação web para consultar o clima atual de cidades ao redor do mundo. O projeto realiza a busca da cidade por meio da API de geocodificação do Open-Meteo e, em seguida, apresenta os dados meteorológicos atuais em uma interface responsiva.

## Funcionalidades

- Busca de cidades por nome
- Temperatura atual e sensação térmica
- Umidade relativa do ar
- Probabilidade de precipitação
- Velocidade e direção do vento
- Condição climática por código WMO
- Identificação de período diurno ou noturno
- Data localizada conforme o fuso horário da cidade
- Estados de carregamento, resultado vazio e busca sem resultados

## Tecnologias

- HTML
- CSS
- TypeScript
- Vite
- APIs Open-Meteo

## APIs utilizadas

### Geocodificação

`https://geocoding-api.open-meteo.com/v1/search`

Obtém coordenadas, país e fuso horário a partir do nome informado pelo usuário.

### Previsão meteorológica

`https://api.open-meteo.com/v1/forecast`

Consulta os dados meteorológicos atuais usando latitude, longitude e fuso horário da cidade.

As APIs utilizadas não exigem chave de acesso.

## Pré-requisitos

- Node.js
- npm

## Instalação e execução

Clone o repositório e instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

O Vite exibirá no terminal o endereço local da aplicação, normalmente `http://localhost:5173`.

## Scripts disponíveis

```bash
npm run dev      # inicia o servidor de desenvolvimento
npm run build    # verifica o TypeScript e gera a versão de produção
npm run preview  # serve localmente a versão gerada
```

## Estrutura do projeto

```text
clima/
├── public/
├── src/
│   ├── assets/
│   ├── services/
│   │   └── openMeteo.ts
│   ├── types/
│   │   └── weather.ts
│   ├── utils/
│   │   ├── weatherCode.ts
│   │   └── windDirection.ts
│   ├── main.ts
│   └── style.css
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Build de produção

Para gerar os arquivos otimizados:

```bash
npm run build
```

O resultado será criado no diretório `dist/`.
