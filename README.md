# @ithie/use-form

**A tiny, decoupled and reactive Vue 3 composable for form and field state management, featuring component-level validation.**

Input components register their fields by a shared `formKey`. No parent form component, no provide/inject wiring, no schema: any component that knows the key can read the form's state. About 1 kB gzipped, no runtime dependencies besides Vue. SSR-safe out of the box.

## Features

- **Decoupled Field Registration:** Fields are registered by the input components themselves (`initField`), however deeply they are nested.
- **Implicit Form Creation:** The form is created on first use of a `formKey`, no explicit initialisation in a parent container required.
- **Centralized State Access:** Validity and data of a form are available anywhere via its `formKey`.
- **Errors only after interaction:** Fields are validated all the time, but an error is only shown once the field was changed, or when `validateAll()` is called (e.g. on submit).
- **Custom Validation Logic:** Plain functions that return an error message on failure.
- **Cross-field Validation:** Validations can read other fields of the form (e.g. "repeat password") and re-run when those change.
- **SSR-safe:** On the server every app instance (i.e. every request) gets its own form state, without any setup.

## Installation

```bash
# With npm
npm install @ithie/use-form

# With yarn
yarn add @ithie/use-form
```

## Usage

### 1. Input Component (MyInputField.vue)

Each input component registers itself as a field of the form named by its `formKey` prop. If the form does not exist yet, it is created implicitly.

```vue
<script setup lang="ts">
import { useField, type FieldProps } from '@ithie/use-form'

// formKey, name, value and validations come from FieldProps; add your own props as needed.
const props = defineProps<FieldProps<string> & { label: string }>()

const { value, isValid, validationError } = useField(props, { default: '' })
</script>

<template>
  <div class="field-wrapper">
    <label :for="name">{{ label }}</label>
    <input :id="name" v-model="value" type="text" :aria-invalid="!isValid" />
    <p v-if="validationError" class="error-message">
      {{ validationError }}
    </p>
  </div>
</template>
```

### 2. Form Container (FormContainer.vue)

The parent places the fields and uses the same `formKey` to access the form's state.

```vue
<script setup lang="ts">
import { useForm, type ValidationFunction } from '@ithie/use-form'
import MyInputField from './MyInputField.vue'

const formKey = 'userProfileForm'

const required: ValidationFunction<string> = (value) => (value ? '' : 'This field is required.')
const maxLength =
  (max: number): ValidationFunction<string> =>
  (value) =>
    value.length <= max ? '' : `Too many characters (max ${max}).`

const { isValid, getFormData, validateAll } = useForm(formKey)

const handleSubmit = () => {
  // Shows the errors of all fields, including the ones the user never touched.
  if (validateAll()) {
    console.log('Form is valid.', getFormData())
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit">
    <MyInputField
      :form-key="formKey"
      name="username"
      label="Username"
      value="JohnDoe"
      :validations="[required, maxLength(100)]"
    />
    <MyInputField :form-key="formKey" name="email" label="E-Mail" :validations="[required]" />

    <button type="submit">Submit Profile (Valid: {{ isValid }})</button>
  </form>
</template>
```

## API Reference

### `useForm(formKey: string)`

Returns the form for the given key and creates it if it does not exist yet. Call it in `setup()`, like any composable.

| Parameter | Type   | Description                       |
| --------- | ------ | --------------------------------- |
| formKey   | string | A unique identifier for the form. |

**Returns:**

| Property                | Type                               | Description                                                                                                   |
| ----------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `isValid`               | `Readonly<Ref<boolean>>`           | `true` if every registered field holds a valid value, whether touched or not. A form without fields is valid. |
| `initField(options)`    | function                           | Registers a field, see below.                                                                                 |
| `getFormData()`         | `() => Record<string, unknown>`    | Returns a plain snapshot of all values, keyed by field name.                                                  |
| `setValue(name, value)` | `(name: string, value: T) => void` | Sets the value of a registered field. Counts as a change, so its error becomes visible.                       |
| `validateAll()`         | `() => boolean`                    | Shows the errors of all fields, including untouched ones, and returns `isValid`. Use it on submit.            |

### `useField(props: FieldProps<T>, options: { default: T })`

Registers an input component as a field, straight from its props. Shorthand for `useForm(props.formKey).initField({ name, value, validations })`.

| Prop          | Type                                 | Description                                      |
| ------------- | ------------------------------------ | ------------------------------------------------ |
| `formKey`     | string                               | Key of the form the field belongs to.            |
| `name`        | string                               | The unique name of the field within the form.    |
| `value`       | T (optional)                         | The initial value; `options.default` if not set. |
| `validations` | `ValidationFunction<T>[]` (optional) | Validation functions, run in order.              |

Use `defineProps<FieldProps<T>>()` (Vue 3.3+), optionally combined with your own props: `defineProps<FieldProps<string> & { label: string }>()`. `name`, `formKey` and `validations` are read once, when the field registers.

**Returns:** the same as `initField()`.

### `initField(options: InitFieldData<T>)`

Registers a field in the form. Use it instead of `useField()` if a component registers several fields, or if its props don't follow `FieldProps`. Call it in `setup()`; the field is removed from the form again when the component unmounts.

| Parameter   | Type                      | Description                                   |
| ----------- | ------------------------- | --------------------------------------------- |
| name        | string                    | The unique name of the field within the form. |
| value       | T                         | The initial value of the field.               |
| validations | `ValidationFunction<T>[]` | Optional validation functions, run in order.  |

**Returns:** an object of refs (destructure it to use them in the template):

| Property          | Type                     | Description                                                                              |
| ----------------- | ------------------------ | ---------------------------------------------------------------------------------------- |
| `value`           | `Ref<T>`                 | The field's value, ready for `v-model`.                                                  |
| `isValid`         | `Readonly<Ref<boolean>>` | `false` only if the field was changed (or `validateAll()` ran) and its value is invalid. |
| `validationError` | `Readonly<Ref<string>>`  | The message of the first failing validation, empty until then.                           |

### Validation function (`ValidationFunction<T>`)

```ts
type ValidationFunction<T> = (value: T, form: FormValues) => string | false | null | undefined
```

A validation function takes the current value and returns an error message, or a falsy value if the value is valid. Validations run in order; the first error wins.

| Return Value | Interpretation                                     | Example                            |
| ------------ | -------------------------------------------------- | ---------------------------------- |
| string       | Validation fails. The string is the error message. | `'Field is required.'`             |
| falsy value  | Validation succeeds.                               | `''`, `null`, `undefined`, `false` |

### Cross-field validation

The second argument, `form`, gives read access to the values of all fields of the form, keyed by field name. A validation re-runs automatically whenever one of the fields it reads changes, and only then.

```ts
// "Repeat password" has to match "password"
initField({
  name: 'passwordRepeat',
  value: '',
  validations: [(value, form) => (value === form.password ? '' : 'Passwords do not match.')]
})

// Zip code is only required for Germany
initField({
  name: 'zip',
  value: '',
  validations: [(value, form) => (form.country === 'DE' && !value ? 'Zip code is required.' : '')]
})
```

- `form` is read-only; use `setValue()` to change other fields.
- A field that is not registered (yet) reads as `undefined`. Once it registers, dependent validations re-run.
- As everywhere, the error of a field only shows once that field was changed or `validateAll()` ran. The form's `isValid` reflects the dependency immediately.

## Notes

- **Form keys are global on the client.** Two instances of the same form component with the same `formKey` share their state. Use distinct keys (e.g. include an id) if a form can appear more than once on a page.
- **SSR:** On the server, the form state is bound to the app instance, so requests never share it. `useForm()` has to be called synchronously in `setup()` there, i.e. before the first `await` of an async `setup()`; otherwise it throws.

## Contributing

Contributions, issues, and feature requests are welcome!

## License

Distributed under the MIT License.
