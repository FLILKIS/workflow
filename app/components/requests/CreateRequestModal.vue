<script setup lang="ts">
import type { RequestPriority } from '~/types/request'
import { PRIORITY_META } from '~/utils/request-meta'

export interface CreateRequestFormPayload {
  title: string
  customerId: string
  priority: RequestPriority
  description: string
}

const props = withDefaults(
  defineProps<{
    open: boolean
    customers: { value: string; label: string }[]
    submitting?: boolean
    submitError?: string
  }>(),
  { submitting: false },
)

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'create', payload: CreateRequestFormPayload): void
}>()

const title = ref('')
const description = ref('')
const customerId = ref('')
const priority = ref<RequestPriority>('normal')
const titleError = ref('')

const priorityOptions = (Object.keys(PRIORITY_META) as RequestPriority[]).map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}))

function setCustomer(value: string): void {
  customerId.value = value
}

function setPriority(value: string): void {
  priority.value = value as RequestPriority
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      title.value = ''
      description.value = ''
      customerId.value = props.customers[0]?.value ?? ''
      priority.value = 'normal'
      titleError.value = ''
    }
  },
)

watch(
  () => props.customers,
  (list) => {
    if (!list.some((item) => item.value === customerId.value)) {
      customerId.value = list[0]?.value ?? ''
    }
  },
)

watch(
  () => title.value,
  () => {
    if (titleError.value) titleError.value = ''
  },
)

function submit(): void {
  if (props.submitting) return
  const value = title.value.trim()
  if (value.length < 3) {
    titleError.value = 'Укажите название заявки (минимум 3 символа)'
    return
  }
  emit('create', {
    title: value,
    customerId: customerId.value,
    priority: priority.value,
    description: description.value.trim(),
  })
}
</script>

<template>
  <UiModal
    :open="open"
    title="Новая заявка"
    description="Заполните основные поля — заявка появится в списке со статусом «Новая»."
    @update:open="emit('update:open', $event)"
  >
    <form class="create-form" novalidate @submit.prevent="submit">
      <UiField
        v-model="title"
        label="Название заявки"
        placeholder="Например, Не работает доступ к CRM"
        :error="titleError"
        :disabled="submitting"
        required
      />

      <UiField
        v-model="description"
        as="textarea"
        label="Описание"
        placeholder="Опишите проблему или задачу…"
        :rows="4"
        :disabled="submitting"
      />

      <div class="create-form__row">
        <UiSelect
          label="Клиент"
          :model-value="customerId"
          :options="customers"
          :disabled="submitting || customers.length === 0"
          @update:model-value="setCustomer"
        />
        <UiSelect
          label="Приоритет"
          :model-value="priority"
          :options="priorityOptions"
          :disabled="submitting"
          @update:model-value="setPriority"
        />
      </div>

      <p v-if="submitError" class="create-form__error" role="alert">{{ submitError }}</p>
    </form>

    <template #footer>
      <UiButton variant="ghost" :disabled="submitting" @click="emit('update:open', false)">Отмена</UiButton>
      <UiButton variant="primary" :loading="submitting" :disabled="submitting" @click="submit">
        Создать заявку
      </UiButton>
    </template>
  </UiModal>
</template>

<style scoped>
.create-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.create-form__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

.create-form__error {
  margin: 0;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  color: var(--priority-critical);
}

@media (min-width: 480px) {
  .create-form__row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
