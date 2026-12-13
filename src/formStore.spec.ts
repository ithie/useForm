import { describe, it, expect, beforeEach } from 'vitest'

import { ref } from 'vue'

import { createForm, getForm, getFormStore, resetClientStore } from './formStore'

describe('formStore (client)', () => {
  beforeEach(() => {
    resetClientStore()
  })

  it('should return the same store on every call, also outside of setup()', () => {
    expect(getFormStore()).toBe(getFormStore())
  })

  it('should create a form on first access and reuse it afterwards', () => {
    const store = getFormStore()

    const form = getForm(store, 'signupForm')

    expect(form.fields).toEqual({})
    expect(getForm(store, 'signupForm')).toBe(form)
    expect(getForm(store, 'otherForm')).not.toBe(form)
  })

  it('should start with an empty store after a reset', () => {
    getForm(getFormStore(), 'signupForm')

    resetClientStore()

    expect(getFormStore()).toEqual({})
  })
})

describe('form values', () => {
  const createFilledForm = () => {
    const form = createForm()
    const entry = (value: unknown) => ({
      value: ref(value),
      isValueValid: ref(true),
      isTouched: ref(false)
    })

    form.fields.firstName = entry('Jane')
    form.fields.age = entry(42)

    return form
  }

  it('should expose the current field values by name', () => {
    const form = createFilledForm()

    expect(form.values.firstName).toBe('Jane')
    expect(form.values.age).toBe(42)
    expect(form.values.unknown).toBeUndefined()

    form.fields.firstName.value.value = 'John'

    expect(form.values.firstName).toBe('John')
  })

  it('should behave like a plain object for keys, spread and "in"', () => {
    const form = createFilledForm()

    expect(Object.keys(form.values)).toEqual(['firstName', 'age'])
    expect({ ...form.values }).toEqual({ firstName: 'Jane', age: 42 })
    expect('firstName' in form.values).toBe(true)
    expect('unknown' in form.values).toBe(false)
    expect(Object.getOwnPropertyDescriptor(form.values, 'unknown')).toBeUndefined()
    expect((form.values as Record<symbol, unknown>)[Symbol.iterator]).toBeUndefined()
    expect(Symbol.iterator in form.values).toBe(false)
  })

  it('should ignore inherited names like "constructor"', () => {
    const form = createFilledForm()

    expect(form.values.constructor).toBeUndefined()
    expect(form.values.toString).toBeUndefined()
    expect('toString' in form.values).toBe(false)
  })

  it('should be read-only', () => {
    const form = createFilledForm()
    const values = form.values as Record<string, unknown>

    expect(() => {
      values.firstName = 'John'
    }).toThrow(/read-only/)
    expect(() => {
      delete values.firstName
    }).toThrow(/read-only/)
    expect(form.values.firstName).toBe('Jane')
  })
})
