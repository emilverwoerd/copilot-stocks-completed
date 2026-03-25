<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import SearchBar from './features/stocks/components/SearchBar.vue'
import StockChartCard from './features/stocks/components/StockChartCard.vue'
import { useStocksStore, type Metric, type RangePreset } from './features/stocks/stores/useStocksStore'

const store = useStocksStore()

const rangePresets: RangePreset[] = ['30', '90', '180', 'max']
const metrics: Array<{ value: Metric; label: string }> = [
  { value: 'close', label: 'Close' },
  { value: 'open', label: 'Open' },
  { value: 'high', label: 'High' },
  { value: 'low', label: 'Low' },
]

const apiBanner = computed(() =>
  store.apiKeyConfigured
    ? null
    : 'Missing API key: create stock-markets-app/.env.local with VITE_ALPHA_VANTAGE_API_KEY=...'
)

// LocalStorage persistence (plan step 13)
const LS_KEY = 'stocks-app:v1'
onMounted(() => {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as { selectedSymbols?: string[]; rangePreset?: RangePreset; metric?: Metric }
    if (Array.isArray(parsed.selectedSymbols)) {
      store.selectedSymbols = parsed.selectedSymbols.map((s) => String(s).toUpperCase()).slice(0, store.maxCharts)
    }
    if (parsed.rangePreset && rangePresets.includes(parsed.rangePreset)) store.rangePreset = parsed.rangePreset
    if (parsed.metric && metrics.some((m) => m.value === parsed.metric)) store.metric = parsed.metric

    // lazily refetch restored symbols
    store.selectedSymbols.forEach((s) => {
      store.fetchDailySeries(s)
    })
  } catch {
    // ignore corrupt storage
  }
})

watch(
  () => ({ selectedSymbols: store.selectedSymbols, rangePreset: store.rangePreset, metric: store.metric }),
  (v) => {
    localStorage.setItem(LS_KEY, JSON.stringify(v))
  },
  { deep: true }
)
</script>

<template>
  <div class="min-h-screen">
    <header class="mx-auto max-w-6xl px-4 pt-10 pb-6">
      <div class="flex items-start justify-between gap-6">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Stock Markets
            <span class="text-sky-300">Dashboard</span>
          </h1>
          <p class="mt-1 text-sm text-slate-300">
            Search a symbol and compare multiple stocks side-by-side.
          </p>
        </div>

        <div class="hidden md:block text-xs text-slate-400">
          Powered by Alpha Vantage
        </div>
      </div>

      <div v-if="apiBanner" class="mt-6 rounded-2xl border border-amber-300/20 bg-amber-500/10 p-4">
        <div class="text-sm font-semibold text-amber-100">API key required</div>
        <div class="mt-1 text-sm text-amber-100/90">{{ apiBanner }}</div>
      </div>

      <div class="mt-6">
        <SearchBar />
      </div>

      <div class="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap items-center gap-2">
          <div class="text-xs font-semibold text-slate-300">Range</div>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="p in rangePresets"
              :key="p"
              type="button"
              class="rounded-xl px-3 py-2 text-sm font-semibold border transition"
              :class="
                store.rangePreset === p
                  ? 'border-sky-300/30 bg-sky-500/15 text-sky-100'
                  : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
              "
              @click="store.setRangePreset(p)"
            >
              {{ p === 'max' ? 'Max' : p }}
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div class="text-xs font-semibold text-slate-300">Metric</div>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="m in metrics"
              :key="m.value"
              type="button"
              class="rounded-xl px-3 py-2 text-sm font-semibold border transition"
              :class="
                store.metric === m.value
                  ? 'border-violet-300/30 bg-violet-500/15 text-violet-100'
                  : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
              "
              @click="store.setMetric(m.value)"
            >
              {{ m.label }}
            </button>
          </div>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 pb-12">
      <div v-if="store.selectedSymbols.length === 0" class="rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-6">
        <div class="text-lg font-semibold">Add your first chart</div>
        <p class="mt-1 text-sm text-slate-300">
          Use the search box to find a symbol (e.g. <span class="text-slate-100 font-semibold">MSFT</span>) and click a result.
        </p>
        <p class="mt-2 text-sm text-slate-400">Tip: add multiple symbols to compare trends.</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <StockChartCard v-for="symbol in store.selectedSymbols" :key="symbol" :symbol="symbol" />
      </div>
    </main>
  </div>
</template>
