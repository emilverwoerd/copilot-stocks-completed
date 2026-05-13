export type StockSearchResult = {
  symbol: string
  name: string
  region: string
  currency: string
  type: string
}

export type SeriesData = {
  dates: string[]
  open: number[]
  high: number[]
  low: number[]
  close: number[]
  volume: number[]
}

export type AlphaVantageErrorCode =
  | 'MISSING_API_KEY'
  | 'RATE_LIMIT'
  | 'API_ERROR'
  | 'NETWORK'
  | 'INVALID_RESPONSE'

export class AlphaVantageClientError extends Error {
  readonly code: AlphaVantageErrorCode

  constructor(code: AlphaVantageErrorCode, message: string) {
    super(message)
    this.name = 'AlphaVantageClientError'
    this.code = code
  }
}

const BASE_URL = (import.meta.env.VITE_ALPHA_VANTAGE_BASE_URL as string) || 'https://www.alphavantage.co/query'
const SERIES_CACHE = new Map<string, SeriesData>()
const SEARCH_CACHE = new Map<string, { atMs: number; results: StockSearchResult[] }>()
const SEARCH_TTL_MS = 30_000

function getApiKey(): string {
  const key = import.meta.env.VITE_ALPHA_VANTAGE_API_KEY as string | undefined
  if (!key) {
    throw new AlphaVantageClientError(
      'MISSING_API_KEY',
      'Missing VITE_ALPHA_VANTAGE_API_KEY. Create a .env.local file and set the key.'
    )
  }
  return key
}

export function isApiKeyConfigured(): boolean {
  return Boolean(import.meta.env.VITE_ALPHA_VANTAGE_API_KEY)
}

function buildUrl(params: Record<string, string>): string {
  const url = new URL(BASE_URL)
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value))
  url.searchParams.set('apikey', getApiKey())
  return url.toString()
}

async function fetchJson(params: Record<string, string>, options?: { timeoutMs?: number }): Promise<unknown> {
  const timeoutMs = options?.timeoutMs ?? 12_000
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(buildUrl(params), {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    })

    const json = (await res.json()) as any

    const errorMessage = typeof json?.['Error Message'] === 'string' ? (json['Error Message'] as string) : null
    if (errorMessage) {
      throw new AlphaVantageClientError('API_ERROR', errorMessage)
    }

    const note = typeof json?.Note === 'string' ? (json.Note as string) : null
    if (note) {
      throw new AlphaVantageClientError('RATE_LIMIT', note)
    }

    return json
  } catch (err: any) {
    if (err instanceof AlphaVantageClientError) throw err

    const message = err?.name === 'AbortError' ? 'Request timed out. Please retry.' : 'Network error. Please retry.'
    throw new AlphaVantageClientError('NETWORK', message)
  } finally {
    clearTimeout(timeout)
  }
}

export async function symbolSearch(keywords: string): Promise<StockSearchResult[]> {
  const normalized = keywords.trim()
  if (!normalized) return []

  const cached = SEARCH_CACHE.get(normalized.toLowerCase())
  if (cached && Date.now() - cached.atMs < SEARCH_TTL_MS) return cached.results

  const json = (await fetchJson({
    function: 'SYMBOL_SEARCH',
    keywords: normalized,
  })) as any

  const matches = Array.isArray(json?.bestMatches) ? (json.bestMatches as any[]) : null
  if (!matches) {
    throw new AlphaVantageClientError('INVALID_RESPONSE', 'Unexpected search response from Alpha Vantage.')
  }

  const results: StockSearchResult[] = matches
    .map((m) => {
      const symbol = String(m?.['1. symbol'] ?? '').trim()
      const name = String(m?.['2. name'] ?? '').trim()
      if (!symbol || !name) return null

      return {
        symbol,
        name,
        type: String(m?.['3. type'] ?? '').trim(),
        region: String(m?.['4. region'] ?? '').trim(),
        currency: String(m?.['8. currency'] ?? '').trim(),
      } satisfies StockSearchResult
    })
    .filter((x): x is StockSearchResult => Boolean(x))

  SEARCH_CACHE.set(normalized.toLowerCase(), { atMs: Date.now(), results })
  return results
}

export async function timeSeriesDaily(symbol: string, options?: { force?: boolean }): Promise<SeriesData> {
  const normalized = symbol.trim().toUpperCase()
  if (!normalized) {
    throw new AlphaVantageClientError('INVALID_RESPONSE', 'Symbol is required.')
  }

  if (!options?.force) {
    const cached = SERIES_CACHE.get(normalized)
    if (cached) return cached
  }

  const json = (await fetchJson({
    function: 'TIME_SERIES_DAILY',
    symbol: normalized,
  })) as any

  const series = json?.['Time Series (Daily)']
  if (!series || typeof series !== 'object') {
    throw new AlphaVantageClientError('INVALID_RESPONSE', 'Unexpected time series response from Alpha Vantage.')
  }

  const datesDesc = Object.keys(series)
  const datesAsc = datesDesc.sort((a, b) => a.localeCompare(b))

  const dates: string[] = []
  const open: number[] = []
  const high: number[] = []
  const low: number[] = []
  const close: number[] = []
  const volume: number[] = []

  for (const date of datesAsc) {
    const row = series[date]
    const o = Number(row?.['1. open'])
    const h = Number(row?.['2. high'])
    const l = Number(row?.['3. low'])
    const c = Number(row?.['4. close'])
    const v = Number(row?.['5. volume'])

    if ([o, h, l, c, v].some((n) => !Number.isFinite(n))) continue

    dates.push(date)
    open.push(o)
    high.push(h)
    low.push(l)
    close.push(c)
    volume.push(v)
  }

  const data: SeriesData = { dates, open, high, low, close, volume }
  SERIES_CACHE.set(normalized, data)
  return data
}
