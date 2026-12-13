// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

import useForm from './useForm'

const FORM_KEY = 'ssrForm'

const Field = defineComponent({
  props: { name: { type: String, required: true }, value: { type: String, required: true } },
  setup(props) {
    const { value } = useForm(FORM_KEY).initField<string>({ name: props.name, value: props.value })
    return () => h('input', { value: value.value })
  }
})

const createApp = (userName: string) =>
  createSSRApp({
    setup() {
      const { getFormData } = useForm(FORM_KEY)
      return () =>
        h('form', [
          h(Field, { name: 'userName', value: userName }),
          h('pre', JSON.stringify(getFormData()))
        ])
    }
  })

describe('useForm (SSR)', () => {
  it('should run without window', () => {
    expect(typeof window).toBe('undefined')
  })

  it('should isolate the form state of concurrent requests', async () => {
    const [alice, bob] = await Promise.all([
      renderToString(createApp('alice')),
      renderToString(createApp('bob'))
    ])

    expect(alice).toContain('value="alice"')
    expect(alice).not.toContain('bob')
    expect(bob).toContain('value="bob"')
    expect(bob).not.toContain('alice')
  })

  it('should not leak fields into the next request', async () => {
    await renderToString(createApp('first'))

    const second = await renderToString(createApp('second'))

    expect(second).not.toContain('first')
  })

  it('should throw a clear error when called outside of setup()', () => {
    expect(() => useForm(FORM_KEY)).toThrow(/must be called synchronously inside setup\(\)/)
  })
})
