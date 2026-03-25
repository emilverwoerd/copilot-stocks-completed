<script setup lang="ts">
import { computed } from 'vue'
import type { ComposeOption } from 'echarts/core'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  ToolboxComponent,
  DataZoomComponent,
  TitleComponent,
} from 'echarts/components'
import type {
  GridComponentOption,
  TooltipComponentOption,
  LegendComponentOption,
  ToolboxComponentOption,
  DataZoomComponentOption,
  TitleComponentOption,
} from 'echarts/components'
import type { LineSeriesOption } from 'echarts/charts'

use([
  CanvasRenderer,
  LineChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  ToolboxComponent,
  DataZoomComponent,
  TitleComponent,
])

type Series = { name: string; data: number[]; color?: string }

type ECOption = ComposeOption<
  | GridComponentOption
  | TooltipComponentOption
  | LegendComponentOption
  | ToolboxComponentOption
  | DataZoomComponentOption
  | TitleComponentOption
  | LineSeriesOption
>

const props = withDefaults(
  defineProps<{
    dates: string[]
    series: Series[]
    height?: number | string
  }>(),
  {
    height: 280,
  }
)

const heightStyle = computed(() => {
  if (typeof props.height === 'number') return `${props.height}px`
  return props.height
})

const option = computed<ECOption>(() => {
  return {
    backgroundColor: 'transparent',
    animation: false,
    grid: {
      left: 10,
      right: 16,
      top: 28,
      bottom: 42,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      backgroundColor: 'rgba(2, 6, 23, 0.92)',
      borderColor: 'rgba(255,255,255,0.10)',
      textStyle: { color: '#e2e8f0' },
    },
    legend: {
      top: 0,
      textStyle: { color: '#cbd5e1' },
      inactiveColor: 'rgba(148,163,184,0.45)',
    },
    toolbox: {
      right: 0,
      top: 0,
      iconStyle: {
        borderColor: 'rgba(226,232,240,0.6)',
      },
      feature: {
        saveAsImage: { title: 'Save image' },
        restore: { title: 'Restore' },
        dataZoom: { title: { zoom: 'Zoom', back: 'Reset zoom' } },
      },
    },
    xAxis: {
      type: 'category',
      data: props.dates,
      boundaryGap: false,
      axisLine: { lineStyle: { color: 'rgba(148,163,184,0.35)' } },
      axisLabel: { color: 'rgba(226,232,240,0.75)' },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: 'rgba(226,232,240,0.75)' },
      splitLine: { lineStyle: { color: 'rgba(148,163,184,0.12)' } },
    },
    dataZoom: [
      { type: 'inside' },
      {
        type: 'slider',
        height: 22,
        bottom: 10,
        borderColor: 'rgba(255,255,255,0.10)',
        backgroundColor: 'rgba(255,255,255,0.04)',
        fillerColor: 'rgba(56,189,248,0.16)',
        handleStyle: {
          color: 'rgba(226,232,240,0.55)',
          borderColor: 'rgba(255,255,255,0.20)',
        },
        textStyle: { color: 'rgba(226,232,240,0.55)' },
      },
    ],
    series: props.series.map((s) => ({
      name: s.name,
      type: 'line',
      data: s.data,
      showSymbol: false,
      smooth: false,
      lineStyle: {
        width: 2,
        color: s.color,
      },
      emphasis: { focus: 'series' },
    })),
  }
})
</script>

<template>
  <div class="w-full" :style="{ height: heightStyle }">
    <VChart class="h-full w-full" :option="option" autoresize />
  </div>
</template>
