import { FormValues } from './FormValues'

/**
 * Returns an error message if the value is invalid, a falsy value otherwise.
 *
 * `form` gives read access to the values of the other fields for cross-field validation;
 * the validation re-runs automatically when a field it reads changes.
 */
export type ValidationFunction<T> = (
  value: T,
  form: FormValues
) => string | false | null | undefined
