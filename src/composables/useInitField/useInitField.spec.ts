import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'

import useInitField from './useInitField'
import { createForm } from '../../formStore'
import { InitiatedFieldData } from '@/types/InitiatedFieldData'

const required = (value: string) => (value ? '' : 'Field is required')

describe('useInitField', () => {
  it('should register the field in the form with its initial value', () => {
    const form = createForm()

    const field = useInitField(form)({ name: 'username', value: 'JohnDoe' })

    expect(field.value.value).toBe('JohnDoe')
    expect(form.fields.username.value.value).toBe('JohnDoe')
  })

  it('should validate immediately but hide the error until the field is touched', () => {
    const form = createForm()

    const field = useInitField(form)({ name: 'firstName', value: '', validations: [required] })

    expect(form.fields.firstName.isValueValid.value).toBe(false)
    expect(field.isValid.value).toBe(true)
    expect(field.validationError.value).toBe('')

    field.value.value = ''

    expect(field.isValid.value).toBe(false)
    expect(field.validationError.value).toBe('Field is required')

    field.value.value = 'Jane'

    expect(field.isValid.value).toBe(true)
    expect(field.validationError.value).toBe('')
    expect(form.fields.firstName.isValueValid.value).toBe(true)
  })

  it('should keep the state of several fields of one component separate', () => {
    const form = createForm()
    const initField = useInitField(form)

    const first = initField({ name: 'first', value: '', validations: [required] })
    const second = initField({ name: 'second', value: 'ok', validations: [required] })

    first.value.value = ''

    expect(first.isValid.value).toBe(false)
    expect(first.validationError.value).toBe('Field is required')
    expect(second.isValid.value).toBe(true)
    expect(second.validationError.value).toBe('')
  })

  it('should remove the field from the form on unmount', async () => {
    const form = createForm()

    const wrapper = mount(
      defineComponent({
        setup() {
          useInitField(form)({ name: 'email', value: 'a@b.c' })
          return () => h('div')
        }
      })
    )

    expect(form.fields.email).toBeDefined()

    wrapper.unmount()
    await nextTick()

    expect(form.fields.email).toBeUndefined()
  })

  it('should not remove a newer field with the same name when the old one unmounts', async () => {
    const form = createForm()
    let latest: InitiatedFieldData<string> | undefined

    const Field = defineComponent({
      setup() {
        latest = useInitField(form)({ name: 'email', value: 'a@b.c' })
        return () => h('div')
      }
    })

    const oldWrapper = mount(Field)
    mount(Field)

    oldWrapper.unmount()
    await nextTick()

    expect(form.fields.email).toBeDefined()
    expect(form.fields.email.value).toBe(latest!.value)
  })
})
