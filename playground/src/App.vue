<template>
  <div class="app" :style="formStyles">
    <TextInput
      label="First Name"
      :form-key="formKey"
      name="firstname"
      required
      :validations="[(val: string) => (val?.length ? '' : 'Field is required')]"
    />
    <TextInput label="Last Name" :form-key="formKey" name="lastname" />
    <TextInput
      label="Optional Number"
      :form-key="formKey"
      name="number"
      :validations="[
        (val: string) => (!val || !Number.isNaN(parseInt(val)) ? '' : 'Must be a number')
      ]"
    />
  </div>
  <hr />
  <button type="button" @click="submit">Submit</button>
  {{ submitResult }}
  <hr />
  Submit Data: {{ formSubmitData }}<br />
  isValid: {{ isValid }}
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import useForm from 'useForm'
import TextInput from './components/TextInput.vue'

const formKey = 'demoKey'

const { getFormData, isValid, validateAll } = useForm(formKey)

const submitResult = ref('')

const submit = () => {
  submitResult.value = validateAll() ? 'Submitted!' : 'Please fix the errors.'
}

const formSubmitData = computed(() => {
  const formData = getFormData()
  return JSON.stringify(formData)
})

const formStyles = computed(() =>
  [
    'display: flex; gap: 8px; padding: 8px',
    `${isValid.value ? 'border: 2px solid black' : 'border: 2px solid red'}`
  ].join(';')
)
</script>

<style scoped>
h1 {
  color: #34495e;
  text-align: center;
}

p {
  color: #42b983;
  text-align: center;
  padding: 0;
  margin: 0;
}

button {
  margin: 0 5px;
}

.app {
  padding: 0;
  margin: 0;
}
</style>
