import { mount } from '@vue/test-utils'
import { expect, test } from 'vitest'
import App from '@/App.vue'

test('показывает номер заявки и плательщика', () => {
  const page = mount(App)
  expect(page.get('h1').text()).toBe('Заявка № 853933')
  expect(page.text()).toContain('ООО Учебный покупатель')
})
