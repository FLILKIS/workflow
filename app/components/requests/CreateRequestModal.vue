<script setup lang="ts">
import type { RequestPriority } from '~/types/request'
import { PRIORITY_META } from '~/utils/request-meta'
import { CLIENTS } from '~/data/requests'

export interface CreateRequestPayload {
  title: string
  client: string
  priority: RequestPriority
  description: string
}

const props = defineProps<{ open: boolean }>()

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'create', payload: CreateRequestPayload): void
}>()

const title = ref('')
const description = ref('')
const client = ref<string>(CLIENTS[0] ?? '')
const priority = ref<RequestPriority>('normal')
const titleError = ref('')

const clientOptions = CLIENTS.map((name) => ({ value: name, label: name }))
const priorityOptions = (Object.keys(PRIORITY_META) as RequestPriority[]).map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}))

function setClient(value: string): void {
  client.value = value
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
      client.value = CLIENTS[0] ?? ''
      priority.value = 'normal'
      titleError.value = ''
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
  const value = title.value.trim()
  if (value.length < 3) {
    titleError.value = 'Укажите название заявки (минимум 3 символа)'
    return
  }
  emit('create', {
    title: value,
    client: client.value,
    priority: priority.value,
    description: description.value.trim(),
  })
  emit('update:open', false)
}
</script>

<template>
  <UiModal
    :open="open"
    title="Новая заявка"
    description="Заполните основные поля — заявка появится в списке со статусом «Новая»."
    @update:open="emit('update:open', $event)"
  >
    <form id="create-request-form" class="create-form" novalidate @submit.prevent="submit">
      <UiField
        v-model="title"
        label="Название заявки"
        placeholder="Например, Не работает доступ к CRM"
        :error="titleError"
        required
      />

      <UiField
        v-model="description"
        as="textarea"
        label="Описание"
        placeholder="Опишите проблему или задачу…"
        :rows="4"
      />

      <div class="create-form__row">
        <UiSelect label="Клиент" :model-value="client" :options="clientOptions" @update:model-value="setClient" />
        <UiSelect
          label="Приоритет"
          :model-value="priority"
          :options="priorityOptions"
          @update:model-value="setPriority"
        />
      </div>
    </form>

    <template #footer>
      <UiButton variant="ghost" @click="emit('update:open', false)">Отмена</UiButton>
      <UiButton variant="primary" type="submit" @click="submit">Создать заявку</UiButton>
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

@media (min-width: 480px) {
  .create-form__row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
