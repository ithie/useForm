import { Ref } from 'vue'

export type InitiatedFieldData<T> = {
  value: Ref<T>
  /** False only if the field was touched and its value is invalid. */
  isValid: Readonly<Ref<boolean>>
  /** Error message of the first failing validation; empty until the field was touched. */
  validationError: Readonly<Ref<string>>
}
