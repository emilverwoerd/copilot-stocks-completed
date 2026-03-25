import { defineStore } from 'pinia'
import {
  AlphaVantageClientError,
  type SeriesData,
  type StockSearchResult,
  isApiKeyConfigured,
  symbolSearch,
  timeSeriesDaily,
} from '../services/alphaVantageClient'

type SeriesStatus = 'idle' | 'loading' | 'ready' | 'error'

type SeriesState = {
  status: SeriesStatus
  data?: SeriesData
  error?: string
  lastUpdated?: string
  name?: string
}

export type RangePreset = '30' | '90' | '180' | 'max'
export type Metric = 'close' | 'open' | 'high' | 'low'

const MAX_CHARTS = 6

function isoNow(): string {
  return new Date().toISOString()
}

function friendlyErrorMessage(err: unknown): string {
  if (err instanceof AlphaVantageClientError) return err.message
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please retry.'
}

function sliceByRange<T>(arr: T[], preset: RangePreset): T[] {
  if (preset === 'max') return arr
  const n = Number(preset)
  if (!Number.isFinite(n) || n <= 0) return arr
  return arr.slice(Math.max(0, arr.length - n))
}

export const useStocksStore = defineStore('stocks', {
  state: () => ({
    // Search
    searchQuery: '' as string,
    searchResults: [] as StockSearchResult[],
    isSearching: false as boolean,
    searchError: null as string | null,

    // Selection
    selectedSymbols: [] as string[],

    // Series
    seriesBySymbol: {} as Record<string, SeriesState>,

    // Controls
    rangePreset: '90' as RangePreset,
    metric: 'close' as Metric,
  }),
  getters: {
    apiKeyConfigured(): boolean {
      return isApiKeyConfigured()
    },
    canAddMoreCharts(state): boolean {
      return state.selectedSymbols.length < MAX_CHARTS
    },
    maxCharts(): number {
      return MAX_CHARTS
    },
    selectedSeriesStates(state): Array<{ symbol: string; state: SeriesState }> {
      return state.selectedSymbols.map((symbol) => ({ symbol, state: state.seriesBySymbol[symbol] ?? { status: 'idle' } }))
    },
    seriesView:
      (state) =>
      (symbol: string): { dates: string[]; values: number[]; name?: string } | null => {
        const s = state.seriesBySymbol[symbol]
        if (!s?.data) return null

        const data = s.data
        const dates = sliceByRange(data.dates, state.rangePreset)
        const series = sliceByRange(data[state.metric], state.rangePreset)

        return { dates, values: series, name: s.name }
      },
  },
  actions: {
    async searchSymbols(query: string) {
      this.searchQuery = query
      const normalized = query.trim()

      if (!this.apiKeyConfigured) {
        this.searchResults = []
        this.searchError = 'Missing API key. Set VITE_ALPHA_VANTAGE_API_KEY in .env.local to enable search.'
        return
      }

      if (!normalized) {
        this.searchResults = []
        this.searchError = null
        return
      }

      this.isSearching = true
      this.searchError = null

      try {
        this.searchResults = await symbolSearch(normalized)
      } catch (err) {
        this.searchResults = []
        this.searchError = friendlyErrorMessage(err)
      } finally {
        this.isSearching = false
      }
    },

    async addSymbol(symbol: string, meta?: { name?: string }) {
      const normalized = symbol.trim().toUpperCase()
      if (!normalized) return

      if (!this.apiKeyConfigured) {
        this.searchError = 'Missing API key. Set VITE_ALPHA_VANTAGE_API_KEY in .env.local to enable search.'
        return
      }

      if (this.selectedSymbols.includes(normalized)) return
      if (this.selectedSymbols.length >= MAX_CHARTS) {
        this.searchError = `Max ${MAX_CHARTS} charts. Remove one to add more.`
        return
      }

      this.selectedSymbols.push(normalized)
      this.seriesBySymbol[normalized] = {
        status: 'idle',
        name: meta?.name,
      }

      await this.fetchDailySeries(normalized)
    },

    removeSymbol(symbol: string) {
      const normalized = symbol.trim().toUpperCase()
      this.selectedSymbols = this.selectedSymbols.filter((s) => s !== normalized)
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete this.seriesBySymbol[normalized]
    },

    async fetchDailySeries(symbol: string, options?: { force?: boolean }) {
      const normalized = symbol.trim().toUpperCase()
      if (!normalized) return

      if (!this.seriesBySymbol[normalized]) {
        this.seriesBySymbol[normalized] = { status: 'idle' }
      }

      this.seriesBySymbol[normalized] = {
        ...this.seriesBySymbol[normalized],
        status: 'loading',
        error: undefined,
      }

      try {
        const data = await timeSeriesDaily(normalized, { force: options?.force })
        this.seriesBySymbol[normalized] = {
          ...this.seriesBySymbol[normalized],
          status: 'ready',
          data,
          lastUpdated: isoNow(),
          error: undefined,
        }
      } catch (err) {
        this.seriesBySymbol[normalized] = {
          ...this.seriesBySymbol[normalized],
          status: 'error',
          error: friendlyErrorMessage(err),
          lastUpdated: isoNow(),
        }
      }
    },

    clearSearch() {
      this.searchQuery = ''
      this.searchResults = []
      this.searchError = null
      this.isSearching = false
    },

    setRangePreset(preset: RangePreset) {
      this.rangePreset = preset
    },

    setMetric(metric: Metric) {
      this.metric = metric
    },

    selectFromSearchResult(result: StockSearchResult) {
      return this.addSymbol(result.symbol, { name: result.name })
    },
  },
})
