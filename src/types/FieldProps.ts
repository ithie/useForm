import { ValidationFunction } from './ValidationFunction'

/**
 * Props of an input component that registers itself as a form field.
 * Use it in defineProps<FieldProps<string>>() (Vue 3.3+) and hand the props to useField().
 */
export type FieldProps<T> = {
  /** Key of the form the field belongs to. */
  formKey: string
  /** Name of the field within the form. Read once on registration. */
  name: string
  /** Initial value of the field. */
  value?: T
  /** Validations, run in order. Read once on registration. */
  validations?: ValidationFunction<T>[]
}
