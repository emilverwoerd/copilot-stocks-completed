<script setup lang="ts">
import type { StockSearchResult } from '../services/alphaVantageClient'

defineProps<{
  results: StockSearchResult[]
  isSearching: boolean
  error: string | null
  highlightedIndex: number
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'select', result: StockSearchResult): void
}>()
</script>

<template>
  <div
    v-if="open"
    class="mt-2 overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_60px_rgba(0,0,0,0.55)]"
  >
    <div v-if="error" class="px-3 py-2 text-sm text-rose-200">{{ error }}</div>

    <div v-else-if="isSearching" class="px-3 py-3 text-sm text-slate-300">Searching…</div>

    <div v-else-if="results.length === 0" class="px-3 py-3 text-sm text-slate-300">
      No results.
    </div>

    <ul v-else class="max-h-80 overflow-auto py-1">
      <li v-for="(r, i) in results" :key="r.symbol">
        <button
          type="button"
          class="w-full px-3 py-2 text-left transition flex items-start gap-3"
          :class="
            i === highlightedIndex
              ? 'bg-white/10'
              : 'hover:bg-white/5 focus:bg-white/10 focus:outline-none'
          "
          @click="emit('select', r)"
        >
          <div class="min-w-20">
            <div class="text-sm font-semibold tracking-wide">{{ r.symbol }}</div>
            <div class="text-xs text-slate-400">{{ r.region }}</div>
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-sm text-slate-100 truncate">{{ r.name }}</div>
            <div class="text-xs text-slate-400 truncate">
              <span v-if="r.type">{{ r.type }}</span>
              <span v-if="r.type && r.currency"> · </span>
              <span v-if="r.currency">{{ r.currency }}</span>
            </div>
          </div>
        </button>
      </li>
    </ul>

    <div class="px-3 py-2 text-xs text-slate-400 border-t border-white/10">
      Tip: use ↑ ↓ Enter Esc
    </div>
  </div>
</template>
