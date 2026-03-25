<script setup lang="ts">
import { computed } from 'vue'
import { useStocksStore } from '../stores/useStocksStore'
import StockLineChart from './StockLineChart.vue'

const props = defineProps<{
  symbol: string
}>()

const store = useStocksStore()

const state = computed(() => store.seriesBySymbol[props.symbol])
const view = computed(() => store.seriesView(props.symbol))

const title = computed(() => {
  const name = state.value?.name
  return name ? `${props.symbol} · ${name}` : props.symbol
})

const metricLabel = computed(() => store.metric.toUpperCase())
</script>

<template>
  <div class="rounded-2xl border border-white/10 bg-white/5 backdrop-blur shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_18px_60px_rgba(0,0,0,0.55)]">
    <div class="flex items-start justify-between gap-3 px-4 py-3 border-b border-white/10">
      <div class="min-w-0">
        <div class="text-sm font-semibold tracking-wide text-slate-100 truncate">{{ title }}</div>
        <div class="text-xs text-slate-400">
          {{ metricLabel }} · Range {{ store.rangePreset }}
          <span v-if="state?.lastUpdated"> · {{ new Date(state.lastUpdated).toLocaleString() }}</span>
        </div>
      </div>

      <button
        type="button"
        class="shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 transition"
        @click="store.removeSymbol(props.symbol)"
      >
        Remove
      </button>
    </div>

    <div class="p-4">
      <div v-if="state?.status === 'loading'" class="space-y-3 animate-pulse">
        <div class="h-5 w-40 rounded bg-white/10" />
        <div class="h-56 rounded-xl bg-white/5 border border-white/10" />
      </div>

      <div v-else-if="state?.status === 'error'" class="rounded-xl border border-rose-400/20 bg-rose-500/10 p-4">
        <div class="text-sm font-semibold text-rose-100">Could not load {{ props.symbol }}</div>
        <div class="mt-1 text-sm text-rose-200/90">{{ state?.error }}</div>
        <button
          type="button"
          class="mt-3 rounded-xl px-3 py-2 text-sm font-semibold border border-rose-300/20 bg-rose-500/10 text-rose-100 hover:bg-rose-500/15 transition"
          @click="store.fetchDailySeries(props.symbol, { force: true })"
        >
          Retry
        </button>
      </div>

      <div v-else-if="state?.status === 'ready' && view" class="-mx-1">
        <StockLineChart
          :key="`${props.symbol}-${store.metric}-${store.rangePreset}`"
          :dates="view.dates"
          :series="[{ name: metricLabel, data: view.values, color: '#38bdf8' }]"
          :height="300"
        />
      </div>

      <div v-else class="text-sm text-slate-300">Idle.</div>
    </div>
  </div>
</template>
