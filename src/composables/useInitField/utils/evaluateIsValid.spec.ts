import { describe, it, expect, vi, beforeEach } from 'vitest'
import evaluateIsValid from './evaluateIsValid'
import { ValidationFunction } from '@/types/ValidationFunction'

const successfulValidator = vi.fn<ValidationFunction<string>>(() => null)
const minLengthValidator = vi.fn<ValidationFunction<string>>((value) =>
  value.length < 5 ? 'Value is too short' : ''
)
const alwaysFailsValidator = vi.fn<ValidationFunction<string>>(() => 'Mandatory error')

beforeEach(() => {
  vi.clearAllMocks()
})

describe('evaluateIsValid', () => {
  it('should return [true, ""] without validations', () => {
    expect(evaluateIsValid({ value: 'anything' })).toEqual([true, ''])
  })

  it('should return [true, ""] when all validations pass', () => {
    expect(
      evaluateIsValid({
        value: 'LongEnoughValue',
        validations: [successfulValidator, minLengthValidator]
      })
    ).toEqual([true, ''])

    expect(successfulValidator).toHaveBeenCalledOnce()
    expect(minLengthValidator).toHaveBeenCalledOnce()
  })

  it('should treat every falsy return value as success', () => {
    const validations: ValidationFunction<string>[] = [
      () => '',
      () => null,
      () => undefined,
      () => false
    ]

    expect(evaluateIsValid({ value: 'x', validations })).toEqual([true, ''])
  })

  it('should return [false, errorMessage] for a single failing rule', () => {
    expect(
      evaluateIsValid({
        value: 'four',
        validations: [successfulValidator, minLengthValidator]
      })
    ).toEqual([false, 'Value is too short'])
  })

  it('should short-circuit and return the error of the first failing validator', () => {
    expect(
      evaluateIsValid({
        value: 'ignoredValue',
        validations: [alwaysFailsValidator, minLengthValidator]
      })
    ).toEqual([false, 'Mandatory error'])

    expect(alwaysFailsValidator).toHaveBeenCalledOnce()
    expect(minLengthValidator).not.toHaveBeenCalled()
  })

  it('should pass the form values to every validation', () => {
    const formValues = { password: 'secret' }
    const matchesPassword = vi.fn<ValidationFunction<string>>((value, form) =>
      value === form.password ? '' : 'Passwords differ'
    )

    expect(
      evaluateIsValid({ value: 'secret', validations: [matchesPassword], formValues })
    ).toEqual([true, ''])
    expect(matchesPassword).toHaveBeenCalledWith('secret', formValues)

    expect(evaluateIsValid({ value: 'other', validations: [matchesPassword], formValues })).toEqual(
      [false, 'Passwords differ']
    )
  })

  it('should handle non-string values (e.g., numbers)', () => {
    const numberValidator: ValidationFunction<number> = (value) =>
      value < 10 ? 'Must be at least 10' : ''

    expect(evaluateIsValid({ value: 5, validations: [numberValidator] })).toEqual([
      false,
      'Must be at least 10'
    ])
    expect(evaluateIsValid({ value: 10, validations: [numberValidator] })).toEqual([true, ''])
  })
})
