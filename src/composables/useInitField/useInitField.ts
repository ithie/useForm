import { computed, getCurrentInstance, onUnmounted, ref, Ref } from 'vue'
import { FieldEntry, Form } from '../../formStore'
import evaluateIsValid from './utils/evaluateIsValid'
import { InitFieldData } from '../../types/InitFieldData'
import { InitiatedFieldData } from '../../types/InitiatedFieldData'

export default (form: Form) =>
  <T>({ name, value: initialValue, validations }: InitFieldData<T>): InitiatedFieldData<T> => {
    const rawValue = ref(initialValue) as Ref<T>
    const isTouched = ref(false)

    // Every change of the value marks the field as touched, so errors become visible.
    const value = computed<T>({
      get: () => rawValue.value,
      set: (newValue) => {
        rawValue.value = newValue
        isTouched.value = true
      }
    })

    // Validation always runs on the current value; only the *display* waits for the first touch.
    // Values of other fields read by a validation are tracked too, so cross-field rules stay up to date.
    const validation = computed(() =>
      evaluateIsValid<T>({ validations, value: rawValue.value, formValues: form.values })
    )
    const isValueValid = computed(() => validation.value[0])
    const validationError = computed(() => (isTouched.value ? validation.value[1] : ''))
    const isValid = computed(() => !isTouched.value || isValueValid.value)

    const entry: FieldEntry = {
      value: value as Ref<unknown>,
      isValueValid,
      isTouched
    }

    form.fields[name] = entry

    if (getCurrentInstance()) {
      onUnmounted(() => {
        // Only remove our own entry: a remounted field with the same name may already have replaced it.
        if (form.fields[name] === entry) {
          delete form.fields[name]
        }
      })
    }

    return {
      value,
      isValid,
      validationError
    }
  }
