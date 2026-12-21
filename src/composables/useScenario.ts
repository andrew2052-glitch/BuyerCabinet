import { onMounted, onUnmounted, ref } from 'vue'
import { scenarios } from '@/data/scenarios'
import type { ProcessingStage } from '@/types/order'

function isStage(value: string | null): value is ProcessingStage {
  return value !== null && Object.hasOwn(scenarios, value)
}

function fromUrl(): ProcessingStage {
  const value = new URLSearchParams(location.search).get('scenario')
  return isStage(value) ? value : 'processing'
}

export function useScenario() {
  const stage = ref(fromUrl())
  function selectStage(value: ProcessingStage) {
    if (value === stage.value) return
    const url = new URL(location.href)
    url.searchParams.set('scenario', value)
    history.pushState(null, '', url)
    stage.value = value
  }
  function restoreStage() {
    stage.value = fromUrl()
  }
  onMounted(() => window.addEventListener('popstate', restoreStage))
  onUnmounted(() => window.removeEventListener('popstate', restoreStage))
  return { stage, selectStage }
}
