import { Ref } from 'vue'
import { InitFieldData } from './InitFieldData'
import { InitiatedFieldData } from './InitiatedFieldData'

export type UseFormData = {
  /** True if every registered field holds a valid value, touched or not. */
  isValid: Readonly<Ref<boolean>>
  /** Registers a field in the form. Call it in the setup() of the input component. */
  initField: <T>(fieldData: InitFieldData<T>) => InitiatedFieldData<T>
  /** Returns a plain snapshot of all field values, keyed by field name. */
  getFormData: () => Record<string, unknown>
  /** Sets the value of a registered field (marks it as touched). */
  setValue: <T>(name: string, value: T) => void
  /** Shows the errors of all fields, including untouched ones, and returns isValid. */
  validateAll: () => boolean
}
