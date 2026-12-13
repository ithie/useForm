import useForm from './useForm'
import { FieldProps } from './types/FieldProps'
import { InitiatedFieldData } from './types/InitiatedFieldData'

export type UseFieldOptions<T> = {
  /**
   * Initial value if the `value` prop is not set.
   * Required, so validations never receive `undefined` behind the back of their type.
   */
  default: T
}

/**
 * Registers an input component as a form field, straight from its props.
 *
 * @example
 * const props = defineProps<FieldProps<string> & { label: string }>()
 * const { value, isValid, validationError } = useField(props, { default: '' })
 */
export default <T>(props: FieldProps<T>, options: UseFieldOptions<T>): InitiatedFieldData<T> =>
  useForm(props.formKey).initField<T>({
    name: props.name,
    value: props.value ?? options.default,
    validations: props.validations
  })
