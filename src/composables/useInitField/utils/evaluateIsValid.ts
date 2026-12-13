import { FormValues } from '../../../types/FormValues'
import { ValidationFunction } from '../../../types/ValidationFunction'

/**
 * Runs the validations in order and stops at the first one returning an error message.
 *
 * @returns [isValid, errorMessage]
 */
export default <T>({
  validations,
  value,
  formValues = {}
}: {
  validations?: ValidationFunction<T>[]
  value: T
  formValues?: FormValues
}): [boolean, string] => {
  for (const validate of validations ?? []) {
    const errorMessage = validate(value, formValues)

    if (errorMessage) {
      return [false, errorMessage]
    }
  }

  return [true, '']
}
