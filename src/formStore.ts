import { AppContext, getCurrentInstance, Ref, shallowReactive, toRaw } from 'vue'
import { FormValues } from './types/FormValues'

export type FieldEntry = {
  value: Ref<unknown>
  /** Real validity of the current value, independent of whether an error is shown. */
  isValueValid: Readonly<Ref<boolean>>
  /** Set once the value changed or validateAll() ran; only then errors are shown. */
  isTouched: Ref<boolean>
}

export type Form = {
  fields: Record<string, FieldEntry>
  /** Reactive, read-only view on all field values, handed to the validations. */
  values: FormValues
}

export type FormStore = Record<string, Form>

/**
 * Read-only, reactive view on the current values of a form's fields.
 * Reading `values.password` only tracks that one field, so validations re-run exactly when needed.
 */
const createFormValues = (fields: Record<string, FieldEntry>): FormValues => {
  const fieldOf = (name: string | symbol): FieldEntry | undefined => {
    if (typeof name !== 'string') {
      return undefined
    }

    // Read first, so the lookup is tracked even while the field is not registered yet.
    const field = fields[name]

    // Ignore inherited names like "constructor" or "toString".
    return Object.hasOwn(toRaw(fields), name) ? field : undefined
  }

  return new Proxy({} as FormValues, {
    get: (_, name) => fieldOf(name)?.value.value,
    has: (_, name) => fieldOf(name) !== undefined,
    ownKeys: () => Object.keys(fields),
    getOwnPropertyDescriptor: (_, name) => {
      const field = fieldOf(name)

      return field ? { enumerable: true, configurable: true, value: field.value.value } : undefined
    },
    set: () => {
      throw new TypeError('[use-form] Form values are read-only. Use setValue() instead.')
    },
    deleteProperty: () => {
      throw new TypeError('[use-form] Form values are read-only.')
    }
  })
}

export const createForm = (): Form => {
  const fields = shallowReactive<Record<string, FieldEntry>>({})

  return { fields, values: createFormValues(fields) }
}

const isServer = () => typeof window === 'undefined'

/** Client: one store for the whole page, so forms are reachable from anywhere by key. */
let clientStore: FormStore = {}

/** Server: one store per app instance, i.e. per request. Garbage-collected together with the app. */
const serverStores = new WeakMap<AppContext, FormStore>()

export const getFormStore = (): FormStore => {
  if (!isServer()) {
    return clientStore
  }

  const appContext = getCurrentInstance()?.appContext

  if (!appContext) {
    throw new Error(
      '[use-form] useForm() must be called synchronously inside setup() during SSR (before the first await).'
    )
  }

  let store = serverStores.get(appContext)

  if (!store) {
    store = {}
    serverStores.set(appContext, store)
  }

  return store
}

export const getForm = (store: FormStore, formKey: string): Form => {
  if (!store[formKey]) {
    store[formKey] = createForm()
  }

  return store[formKey]
}

/** Test helper: drops all client-side forms. */
export const resetClientStore = () => {
  clientStore = {}
}
