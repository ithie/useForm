import { computed } from 'vue'
import { getForm, getFormStore } from './formStore'
import useInitField from './composables/useInitField/useInitField'
import { UseFormData } from './types/UseFormData'

export default (formKey: string): UseFormData => {
  const form = getForm(getFormStore(), formKey)

  const isValid = computed(() =>
    Object.values(form.fields).every((field) => field.isValueValid.value)
  )

  return {
    isValid,

    initField: useInitField(form),

    getFormData: () =>
      Object.fromEntries(
        Object.entries(form.fields).map(([name, field]) => [name, field.value.value])
      ),

    setValue: <T>(name: string, value: T): void => {
      const field = form.fields[name]

      if (field) {
        field.value.value = value
      }
    },

    validateAll: () => {
      Object.values(form.fields).forEach((field) => {
        field.isTouched.value = true
      })

      return isValid.value
    }
  }
}
