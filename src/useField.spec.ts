import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, PropType } from 'vue'

import useField from './useField'
import useForm from './useForm'
import { resetClientStore } from './formStore'
import { InitiatedFieldData } from './types/InitiatedFieldData'
import { ValidationFunction } from './types/ValidationFunction'

const FORM_KEY = 'fieldForm'

const required: ValidationFunction<string> = (value) => (value ? '' : 'Field is required')

const TextInput = defineComponent({
  props: {
    formKey: { type: String, required: true },
    name: { type: String, required: true },
    value: { type: String, default: undefined },
    validations: { type: Array as PropType<ValidationFunction<string>[]>, default: undefined }
  },
  setup(props, { expose }) {
    const field = useField(props, { default: '' })

    expose({ field })

    return () => h('input')
  }
})

const fieldOf = (wrapper: ReturnType<typeof mount>) =>
  (wrapper.vm as unknown as { field: InitiatedFieldData<string> }).field

describe('useField', () => {
  beforeEach(() => {
    resetClientStore()
  })

  it('should register the field under formKey and name', () => {
    mount(TextInput, { props: { formKey: FORM_KEY, name: 'email', value: 'a@b.c' } })

    expect(useForm(FORM_KEY).getFormData()).toEqual({ email: 'a@b.c' })
    expect(useForm('otherForm').getFormData()).toEqual({})
  })

  it('should fall back to the default value if no value prop is set', () => {
    const wrapper = mount(TextInput, { props: { formKey: FORM_KEY, name: 'email' } })

    expect(fieldOf(wrapper).value.value).toBe('')
    expect(useForm(FORM_KEY).getFormData()).toEqual({ email: '' })
  })

  it('should apply the validations from the props', () => {
    const wrapper = mount(TextInput, {
      props: { formKey: FORM_KEY, name: 'email', validations: [required] }
    })

    const { isValid, validateAll } = useForm(FORM_KEY)

    expect(isValid.value).toBe(false)
    expect(fieldOf(wrapper).validationError.value).toBe('')

    validateAll()

    expect(fieldOf(wrapper).validationError.value).toBe('Field is required')

    fieldOf(wrapper).value.value = 'a@b.c'

    expect(isValid.value).toBe(true)
    expect(fieldOf(wrapper).validationError.value).toBe('')
  })
})
