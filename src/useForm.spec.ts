import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'

import useForm from './useForm'
import { resetClientStore } from './formStore'
import { InitiatedFieldData } from './types/InitiatedFieldData'
import { ValidationFunction } from './types/ValidationFunction'

const FORM_KEY = 'testForm'

const required: ValidationFunction<string> = (value) => (value ? '' : 'Field is required')

const Field = defineComponent({
  props: {
    name: { type: String, required: true },
    value: { type: String, default: '' },
    isRequired: { type: Boolean, default: false }
  },
  setup(props, { expose }) {
    const field = useForm(FORM_KEY).initField<string>({
      name: props.name,
      value: props.value,
      validations: props.isRequired ? [required] : undefined
    })

    expose({ field })

    return () => h('input')
  }
})

const fieldOf = (wrapper: ReturnType<typeof mount>) =>
  (wrapper.vm as unknown as { field: InitiatedFieldData<string> }).field

describe('useForm', () => {
  beforeEach(() => {
    resetClientStore()
  })

  it('should treat a form without fields as valid', () => {
    expect(useForm(FORM_KEY).isValid.value).toBe(true)
  })

  it('should be invalid if an untouched required field is empty, without showing its error', () => {
    const firstName = mount(Field, { props: { name: 'firstName', isRequired: true } })
    mount(Field, { props: { name: 'lastName' } })

    const { isValid, setValue } = useForm(FORM_KEY)

    setValue('lastName', 'Doe')

    expect(isValid.value).toBe(false)
    expect(fieldOf(firstName).isValid.value).toBe(true)
    expect(fieldOf(firstName).validationError.value).toBe('')
  })

  it('should become valid once all fields hold valid values', () => {
    mount(Field, { props: { name: 'firstName', isRequired: true } })

    const { isValid, setValue } = useForm(FORM_KEY)

    setValue('firstName', 'Jane')

    expect(isValid.value).toBe(true)
  })

  it('should show all errors and return the validity on validateAll()', () => {
    const firstName = mount(Field, { props: { name: 'firstName', isRequired: true } })
    const lastName = mount(Field, { props: { name: 'lastName', value: 'Doe', isRequired: true } })

    expect(useForm(FORM_KEY).validateAll()).toBe(false)

    expect(fieldOf(firstName).isValid.value).toBe(false)
    expect(fieldOf(firstName).validationError.value).toBe('Field is required')
    expect(fieldOf(lastName).isValid.value).toBe(true)
    expect(fieldOf(lastName).validationError.value).toBe('')
  })

  it('should mark a field as touched on setValue()', () => {
    const firstName = mount(Field, {
      props: { name: 'firstName', value: 'Jane', isRequired: true }
    })

    useForm(FORM_KEY).setValue('firstName', '')

    expect(fieldOf(firstName).validationError.value).toBe('Field is required')
  })

  it('should ignore setValue() for unknown fields', () => {
    const { setValue, getFormData } = useForm(FORM_KEY)

    setValue('unknown', 'value')

    expect(getFormData()).toEqual({})
  })

  it('should return a plain snapshot of all values', () => {
    mount(Field, { props: { name: 'firstName', value: 'Jane' } })
    mount(Field, { props: { name: 'lastName', value: 'Doe' } })

    const { getFormData, setValue } = useForm(FORM_KEY)

    const snapshot = getFormData()

    setValue('firstName', 'John')

    expect(snapshot).toEqual({ firstName: 'Jane', lastName: 'Doe' })
    expect(getFormData()).toEqual({ firstName: 'John', lastName: 'Doe' })
  })

  it('should drop unmounted fields from data and validity', async () => {
    const show = ref(true)

    mount(
      defineComponent({
        setup: () => () =>
          show.value ? h(Field, { name: 'optional', isRequired: true }) : h('div')
      })
    )

    const { isValid, getFormData } = useForm(FORM_KEY)

    expect(isValid.value).toBe(false)

    show.value = false
    await nextTick()

    expect(isValid.value).toBe(true)
    expect(getFormData()).toEqual({})
  })

  it('should keep forms with different keys apart', () => {
    mount(Field, { props: { name: 'firstName', isRequired: true } })

    expect(useForm('otherForm').isValid.value).toBe(true)
    expect(useForm('otherForm').getFormData()).toEqual({})
  })

  describe('cross-field validation', () => {
    const PasswordForm = (confirmValidation: ValidationFunction<string>) =>
      defineComponent({
        setup(_, { expose }) {
          const { initField } = useForm(FORM_KEY)

          initField({ name: 'password', value: 'secret' })
          initField({ name: 'nickname', value: '' })
          const confirm = initField({
            name: 'confirm',
            value: 'secret',
            validations: [confirmValidation]
          })

          expose({ field: confirm })

          return () => h('div')
        }
      })

    const matchesPassword: ValidationFunction<string> = (value, form) =>
      value === form.password ? '' : 'Passwords differ'

    it('should re-validate a field when a field it depends on changes', () => {
      const confirm = fieldOf(mount(PasswordForm(matchesPassword)))
      const { isValid, setValue } = useForm(FORM_KEY)

      expect(isValid.value).toBe(true)

      setValue('password', 'changed')

      expect(isValid.value).toBe(false)
      // confirm itself was not touched yet, so its error stays hidden
      expect(confirm.validationError.value).toBe('')

      confirm.value.value = 'changed'

      expect(isValid.value).toBe(true)

      setValue('password', 'changed again')

      expect(confirm.validationError.value).toBe('Passwords differ')
    })

    it('should only re-run a validation when a field it reads changes', () => {
      const spy = vi.fn(matchesPassword)
      const confirm = fieldOf(mount(PasswordForm(spy)))

      expect(confirm.isValid.value).toBe(true)
      const callsBefore = spy.mock.calls.length

      useForm(FORM_KEY).setValue('nickname', 'Johnny')
      expect(confirm.isValid.value).toBe(true)

      expect(spy.mock.calls.length).toBe(callsBefore)

      useForm(FORM_KEY).setValue('password', 'changed')
      expect(useForm(FORM_KEY).isValid.value).toBe(false)

      expect(spy.mock.calls.length).toBe(callsBefore + 1)
    })

    it('should pick up a field that registers after the dependent one', () => {
      const show = ref(false)

      mount(
        defineComponent({
          setup() {
            useForm(FORM_KEY).initField({
              name: 'confirm',
              value: 'secret',
              validations: [matchesPassword]
            })
            return () => (show.value ? h(Field, { name: 'password', value: 'other' }) : h('div'))
          }
        })
      )

      const { isValid } = useForm(FORM_KEY)

      expect(isValid.value).toBe(false)

      show.value = true

      return nextTick().then(() => {
        expect(useForm(FORM_KEY).getFormData()).toEqual({ confirm: 'secret', password: 'other' })
        expect(isValid.value).toBe(false)

        useForm(FORM_KEY).setValue('password', 'secret')

        expect(isValid.value).toBe(true)
      })
    })

    it('should support conditional rules depending on another field', () => {
      const zipRequiredInGermany: ValidationFunction<string> = (value, form) =>
        form.country === 'DE' && !value ? 'Zip code is required in Germany' : ''

      mount(
        defineComponent({
          setup() {
            const { initField } = useForm(FORM_KEY)
            initField({ name: 'country', value: 'FR' })
            initField({ name: 'zip', value: '', validations: [zipRequiredInGermany] })
            return () => h('div')
          }
        })
      )

      const { isValid, setValue } = useForm(FORM_KEY)

      expect(isValid.value).toBe(true)

      setValue('country', 'DE')
      expect(isValid.value).toBe(false)

      setValue('zip', '10115')
      expect(isValid.value).toBe(true)
    })
  })
})
