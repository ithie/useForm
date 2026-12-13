import { ValidationFunction } from './ValidationFunction'

export type InitFieldData<T> = {
  name: string
  value: T
  validations?: ValidationFunction<T>[]
}
