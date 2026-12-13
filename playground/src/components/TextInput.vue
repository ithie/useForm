<template>
  <div
    style="
      padding: 2px;
      display: inline-block;
      border: 1px solid black;
      max-width: 260px;
      width: 260px;
    "
  >
    <div style="display: flex; flex-direction: column">
      <label :for="name" style="display: block; margin-bottom: 4px; font-weight: bold; color: #333">
        {{ label }}
        <span v-if="required" aria-hidden="true" style="color: red; margin-left: 2px"> * </span>
      </label>

      <input
        type="text"
        v-model="value"
        :id="name"
        :name="name"
        :style="styles"
        :aria-required="required ? 'true' : 'false'"
        :aria-describedby="errorMessageName"
      />
      <span :id="errorMessageName" aria-live="polite" role="alert" :style="errorMessageStyles">
        {{ validationError }}
      </span>
    </div>
    <hr />
    DEBUG
    <hr />
    Value: {{ value }}<br />
    IsValid: {{ isValid }}<br />
    Required: {{ required }}<br />
    HasValidator: {{ hasValidator }}<br />
    errorMessage: {{ validationError }}
  </div>
</template>
<script lang="ts" setup>
import { useField, type FieldProps } from 'useForm'
import { computed } from 'vue'

const props = defineProps<FieldProps<string> & { label: string; required?: boolean }>()

const errorMessageName = computed(() => `${props.name}-error-message`)

const hasValidator = computed(() => !!props.validations)
const { isValid, value, validationError } = useField(props, { default: '' })

const errorMessageStyles = computed(() =>
  [
    'color: red; font-size: 0.9em; margin-top: 4px; min-height: 24px',
    `${
      isValid.value
        ? 'visibility: hidden; opacity: 0; pointer-events:none'
        : 'visibility: visible; opacity: 1'
    }`
  ].join(';')
)
const styles = computed(() =>
  ['padding: 8px', `${isValid.value ? 'border: 3px solid black' : 'border: 3px solid red'}`].join(
    ';'
  )
)
</script>
