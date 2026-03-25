<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useStocksStore } from '../stores/useStocksStore'
import SearchResultsList from './SearchResultsList.vue'

const store = useStocksStore()

const rootEl = ref<HTMLElement | null>(null)
const query = ref(store.searchQuery)
const open = ref(false)
const highlightedIndex = ref(0)

const disabled = computed(() => !store.apiKeyConfigured)

let debounceTimer: number | null = null

function close() {
  open.value = false
  highlightedIndex.value = 0
}

function ensureOpen() {
  if (!disabled.value && query.value.trim()) open.value = true
}

function clear() {
  query.value = ''
  store.clearSearch()
  close()
}

function selectHighlighted() {
  const r = store.searchResults[highlightedIndex.value]
  if (!r) return
  store.selectFromSearchResult(r)
  close()
}

function onKeydown(e: KeyboardEvent) {
  if (!open.value && (e.key === 'ArrowDown' || e.key === 'Enter')) {
    ensureOpen()
  }

  if (!open.value) return

  if (e.key === 'Escape') {
    e.preventDefault()
    close()
    return
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    const max = Math.max(0, store.searchResults.length - 1)
    highlightedIndex.value = Math.min(max, highlightedIndex.value + 1)
    return
  }

  if (e.key === 'ArrowUp') {
    e.preventDefault()
    highlightedIndex.value = Math.max(0, highlightedIndex.value - 1)
    return
  }

  if (e.key === 'Enter') {
    e.preventDefault()
    selectHighlighted()
  }
}

function onSelect(r: any) {
  store.selectFromSearchResult(r)
  close()
}

function onDocPointerDown(e: Event) {
  const el = rootEl.value
  if (!el) return
  if (e.target instanceof Node && el.contains(e.target)) return
  close()
}

watch(
  query,
  (q) => {
    if (debounceTimer) window.clearTimeout(debounceTimer)
    debounceTimer = window.setTimeout(() => {
      store.searchSymbols(q)
      if (q.trim()) open.value = true
      else close()
      highlightedIndex.value = 0
    }, 400)
  },
  { immediate: true }
)

watch(
  () => store.searchResults.length,
  () => {
    highlightedIndex.value = 0
  }
)

onMounted(() => {
  document.addEventListener('pointerdown', onDocPointerDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown)
  if (debounceTimer) window.clearTimeout(debounceTimer)
})
</script>

<template>
  <div ref="rootEl" class="relative">
    <div class="flex items-center gap-2">
      <div class="relative flex-1">
        <input
          v-model="query"
          type="text"
          autocomplete="off"
          :disabled="disabled"
          placeholder="Search stocks (e.g. Microsoft, MSFT)"
          class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-10 text-slate-100 placeholder:text-slate-400 outline-none transition shadow-[0_0_0_1px_rgba(255,255,255,0.05)] focus:border-sky-400/40 focus:shadow-[0_0_0_1px_rgba(56,189,248,0.25),0_0_0_4px_rgba(56,189,248,0.10)] disabled:opacity-60"
          @focus="ensureOpen"
          @keydown="onKeydown"
        />

        <button
          v-if="query"
          type="button"
          class="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-slate-300 hover:bg-white/10 hover:text-slate-100"
          @click="clear"
        >
          Clear
        </button>
      </div>

      <div class="hidden sm:flex items-center gap-2">
        <div
          v-if="store.isSearching"
          class="h-9 w-9 rounded-xl border border-white/10 bg-white/5 grid place-items-center text-slate-200"
          title="Searching"
        >
          <span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
        </div>
      </div>
    </div>

    <SearchResultsList
      :open="open"
      :results="store.searchResults"
      :is-searching="store.isSearching"
      :error="store.searchError"
      :highlighted-index="highlightedIndex"
      @select="onSelect"
    />

    <div v-if="!store.canAddMoreCharts" class="mt-2 text-xs text-amber-200">
      Max {{ store.maxCharts }} charts reached. Remove one to add more.
    </div>
  </div>
</template>
