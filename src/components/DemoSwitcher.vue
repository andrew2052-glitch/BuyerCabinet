<script setup lang="ts">
import { ChevronDown } from 'lucide-vue-next'
import type { ProcessingStage } from '@/types/order'
import { stages } from '@/data/stages'

const stage = defineModel<ProcessingStage>({ required: true })
</script>

<template>
  <label>
    Демо <ChevronDown :size="16" aria-hidden="true" />
    <select v-model="stage" aria-label="Демонстрационный сценарий">
      <option v-for="(step, key) in stages" :key="key" :value="key">{{ step.title }}</option>
    </select>
  </label>
</template>

<style scoped lang="scss">
label {
  margin-left: auto;
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 40px;
  padding-inline: 10px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--blue);
  border: 1px solid currentColor;
  border-radius: 8px;
  background: white;
  &:hover {
    background: #f0f4ff;
  }
  &:focus-within {
    outline: 3px solid var(--blue);
    outline-offset: 3px;
  }
}
select {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  font: inherit;
}
</style>
