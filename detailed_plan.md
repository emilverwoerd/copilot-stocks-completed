# Detailed Step-by-Step Plan — Stock Markets App (Vue 3 + Tailwind + ECharts)

This plan implements the requirements from Readme.md:
- Search stocks by keyword (Alpha Vantage `SYMBOL_SEARCH`)
- Select a symbol from results
- Display multiple charts side-by-side
- Remove a chart
- Use cool styling (Tailwind)
- Use feature-rich charts (ECharts)
- No testing steps included

---

## 0) Decisions to lock (tiny, but important)

Before coding, decide these UX rules (to prevent later rework):
- **Duplicate symbols**: prevent duplicates (recommended) vs allow duplicates.
- **Max charts shown**: e.g., 6 (recommended) to keep the UI performant.
- **Default range**: e.g., last 90 trading days.
- **Metric default**: `Close`.
- **Rate limits**: show per-chart error with retry (recommended) + optional global banner.

Definition of done:
- The above rules are documented (in this file or Readme.md).

---

## 1) Project setup (Vue 3 + TypeScript)

Steps:
1. Install prerequisites: Node.js 18+ (recommended 20+) and npm (or pnpm).
2. Scaffold with Vite:
   - `npm create vite@latest stock-markets-app -- --template vue-ts`
3. Run locally:
   - `cd stock-markets-app`
   - `npm install`
   - `npm run dev`

Definition of done:
- Dev server starts.
- Default Vite/Vue page renders.

---

## 2) Tailwind CSS setup (cool, modern styling)

Steps:
1. Install Tailwind deps:
   - `npm install -D tailwindcss postcss autoprefixer`
2. Initialize Tailwind:
   - `npx tailwindcss init -p`
3. Configure `tailwind.config.*` content paths:
   - Include `./index.html`
   - Include `./src/**/*.{vue,js,ts,jsx,tsx}`
4. Create `src/assets/tailwind.css`:
   - `@tailwind base;`
   - `@tailwind components;`
   - `@tailwind utilities;`
5. Import Tailwind once (typically `src/main.ts`).

Design direction (recommended):
- Dark UI, glassy cards, subtle gradient background, soft borders, good focus rings.

Definition of done:
- Tailwind utility classes affect the UI.
- Background + base typography look intentional.

---

## 3) Install and wire core libraries (Pinia + ECharts)

Steps:
1. Install Pinia:
   - `npm install pinia`
2. Install ECharts + Vue wrapper:
   - `npm install echarts vue-echarts`
3. Register Pinia in `src/main.ts`:
   - `app.use(createPinia())`
4. Register `vue-echarts` component strategy:
   - Recommended: register `<VChart />` globally in `src/main.ts`
   - Alternative: import locally per component

Definition of done:
- App runs with Pinia enabled.
- A placeholder ECharts chart renders in a component.

---

## 4) Environment-based API key (no hardcoding)

Steps:
1. Create `.env.local` (gitignored):
   - `VITE_ALPHA_VANTAGE_API_KEY=...`
2. Add a runtime guard:
   - If the key is missing, show a banner and disable search.
3. Later, update docs: explain how to copy the local key from `api-key.txt` into `.env.local`.

Definition of done:
- Without the env var: UI shows clear error.
- With the env var: API calls can execute.

---

## 5) Folder structure (feature-based)

Create:
- `src/features/stocks/components/`
- `src/features/stocks/services/`
- `src/features/stocks/stores/`
- `src/features/stocks/composables/`
- `src/shared/components/`
- `src/shared/utils/`

Definition of done:
- New code is placed in the correct layer (UI vs store vs service).

---

## 6) Alpha Vantage API client (typed + defensive + cached)

Create: `src/features/stocks/services/alphaVantageClient.ts`

### 6.1 Base fetch helper
Requirements:
- Builds URL for `https://www.alphavantage.co/query`
- Injects `apikey` from env
- Uses `fetch` with AbortController timeout (recommended)
- Parses JSON
- Detects Alpha Vantage error shapes:
  - `"Error Message"` → hard error
  - `"Note"` → rate limit error

### 6.2 `symbolSearch(keywords)`
Calls:
- `function=SYMBOL_SEARCH`
- `keywords=<query>`

Normalize output to:
- `{ symbol, name, region, currency, type }[]`

### 6.3 `timeSeriesDaily(symbol)`
Calls:
- `function=TIME_SERIES_DAILY`
- `symbol=<SYMBOL>`

Normalize output to arrays aligned by date:
- `dates[]`, `open[]`, `high[]`, `low[]`, `close[]`, `volume[]`
- Sort dates ascending for charting

### 6.4 Caching
- Add an in-memory cache: `Map<string, NormalizedSeries>` keyed by `symbol`.
- Optionally cache search results by query for a short time window.

Definition of done:
- `symbolSearch("Microsoft")` returns results.
- `timeSeriesDaily("MSFT")` returns arrays without throwing on normal responses.
- Rate limit returns a friendly, explicit error object.

---

## 7) Pinia store (single source of truth)

Create: `src/features/stocks/stores/useStocksStore.ts`

State (suggested):
- Search:
  - `searchQuery: string`
  - `searchResults: StockSearchResult[]`
  - `isSearching: boolean`
  - `searchError: string | null`
- Selection:
  - `selectedSymbols: string[]`
- Time series:
  - `seriesBySymbol: Record<string, { status: 'idle'|'loading'|'ready'|'error', data?: SeriesData, error?: string, lastUpdated?: string }>`
- Global controls:
  - `rangePreset: '30'|'90'|'180'|'max'`
  - `metric: 'close'|'open'|'high'|'low'` (close default)

Actions:
- `searchSymbols(query)`
- `addSymbol(symbol)`
  - prevents duplicates (recommended)
  - triggers fetch
- `removeSymbol(symbol)`
- `fetchDailySeries(symbol, { force?: boolean })`

Definition of done:
- Adding a symbol creates chart state and fetches data.
- Removing a symbol removes the chart from the UI.

---

## 8) Search UX components (debounced, clean)

### 8.1 SearchBar
Create: `src/features/stocks/components/SearchBar.vue`

Behavior:
- Input + clear button
- Debounce 300–500ms before triggering store search
- Shows searching indicator

### 8.2 SearchResultsList
Create: `src/features/stocks/components/SearchResultsList.vue`

Behavior:
- Dropdown/panel with results
- Click result → `store.addSymbol(result.symbol)`
- Nice-to-have: keyboard navigation (up/down/enter/esc)

Tailwind styling targets:
- Rounded input, subtle border glow, good focus ring
- Dropdown as an elevated glass card

Definition of done:
- Typing shows results.
- Clicking a result adds a symbol.

---

## 9) App layout + responsive chart grid

In `src/App.vue` (or a dedicated view):
- Header/title
- Search section
- Controls row (range + metric)
- Chart grid

Tailwind layout:
- Grid: `grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4`

Empty state:
- If no selected symbols, show a friendly panel explaining how to add charts.

Definition of done:
- Layout looks good on mobile and desktop.

---

## 10) Feature-rich chart wrapper (ECharts)

Create: `src/features/stocks/components/StockLineChart.vue`

Props:
- `dates: string[]`
- `series: Array<{ name: string; data: number[]; color?: string }>`
- `height?: number | string` (default ~280px)

ECharts options (required features):
- Tooltip axis-trigger + crosshair:
  - `tooltip: { trigger: 'axis' }`
  - `axisPointer: { type: 'cross' }`
- Legend toggles
- Data zoom (both):
  - `dataZoom: [{ type: 'inside' }, { type: 'slider' }]`
- Toolbox:
  - save as image
  - restore
  - dataZoom
- Dark theme styling:
  - subtle gridlines
  - readable axis labels
- Smooth lines off by default

Definition of done:
- You can zoom into a time window.
- You can export the chart image.

---

## 11) Chart cards (remove + loading + error + retry)

Create: `src/features/stocks/components/StockChartCard.vue`

UI:
- Header: symbol + name (if available)
- Remove button: calls `store.removeSymbol(symbol)`
- Body states:
  - Loading: skeleton
  - Error: message + retry button (`store.fetchDailySeries(symbol, { force: true })`)
  - Ready: render `StockLineChart`

Definition of done:
- Multiple charts show side-by-side.
- Removing a chart updates immediately.

---

## 12) Compare-friendly global controls (range + metric)

Add controls above the grid:
- Range presets: 30 / 90 / 180 / Max
- Metric: Close (default), optionally Open/High/Low

Implementation rules:
- Do not refetch on range/metric changes.
- Slice the existing arrays client-side in computed selectors.
- When range changes, reset chart zoom:
  - simplest: rebuild ECharts options so zoom resets
  - or call ECharts restore via exposed instance (optional)

Definition of done:
- Changing range updates all charts consistently.
- Users can still zoom per chart.

---

## 13) Persistence (localStorage)

Persist:
- `selectedSymbols`
- `rangePreset`
- `metric`

Hydrate on app load:
- Load persisted settings
- Refetch time series for restored symbols lazily

Definition of done:
- Reload page: previous selections return.

---

## 14) Tailwind polish (make it feel premium)

Add consistent UI primitives:
- Card styles (glassy): `bg-white/5 border border-white/10 backdrop-blur`
- Buttons: consistent size, hover/focus states
- Inputs: clear focus rings, good contrast
- Transitions: subtle `transition` + `duration-150`

Definition of done:
- UI feels cohesive, not like default components.

---

## 15) Documentation (no tests)

Update Readme.md with:
- `.env.local` setup and `VITE_ALPHA_VANTAGE_API_KEY`
- Commands: `npm install`, `npm run dev`, `npm run build`
- Notes on Alpha Vantage rate limiting and app behavior

Explicitly do not add any testing section.

Definition of done:
- A new developer can run the app quickly.
