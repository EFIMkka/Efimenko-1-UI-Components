<script setup lang="ts">
import AppInput from '~/components/ui/AppInput.vue'
import AppSelect from '~/components/ui/AppSelect.vue'
import { ASSIGNEE_OPTIONS } from '~/utils/mock-data'
import type { AssigneeFilter, PriorityFilter, SortMode, StatusFilter } from '~/utils/types'
import { STATUS_ORDER, STATUS_META, PRIORITY_ORDER, PRIORITY_META } from '~/utils/constants'
import type { RequestQuery } from '~/composables/useRequests'

/**
 * Фильтры заявок — по макету Figma: поиск, статус, приоритет,
 * исполнитель и сортировка. Поля строки/метки + нативные контролы:
 * клавиатурная навигация (стрелки, Home/End, ввод текста) работает из коробки.
 */
const props = defineProps<{ query: RequestQuery }>()

const emit = defineEmits<{ 'update:query': [value: RequestQuery] }>()

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Все статусы' },
  ...STATUS_ORDER.map((s) => ({ value: s as StatusFilter, label: STATUS_META[s].label })),
]

const PRIORITY_OPTIONS: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'Все приоритеты' },
  ...PRIORITY_ORDER.map((p) => ({ value: p as PriorityFilter, label: PRIORITY_META[p].label })),
]

const ASSIGNEE_SELECT_OPTIONS = [
  { value: 'all', label: 'Все заявки' },
  { value: 'unassigned', label: 'Без исполнителя' },
  ...ASSIGNEE_OPTIONS.map((a) => ({ value: a, label: a })),
]

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
  { value: 'deadline', label: 'По сроку решения' },
  { value: 'priority', label: 'По приоритету' },
]

function patch(fields: Partial<RequestQuery>) {
  emit('update:query', { ...props.query, ...fields })
}
</script>

<template>
  <div class="flex flex-wrap items-end gap-3">
    <div class="min-w-[200px] flex-1 basis-56">
      <AppInput
        :model-value="query.search"
        label="Поиск"
        placeholder="Номер или название заявки"
        @update:model-value="patch({ search: $event })"
      />
    </div>

    <div class="w-[180px]">
      <AppSelect
        :model-value="query.status"
        label="Статус"
        :options="STATUS_OPTIONS"
        @update:model-value="patch({ status: $event as StatusFilter })"
      />
    </div>

    <div class="w-[180px]">
      <AppSelect
        :model-value="query.priority"
        label="Приоритет"
        :options="PRIORITY_OPTIONS"
        @update:model-value="patch({ priority: $event as PriorityFilter })"
      />
    </div>

    <div class="w-[200px]">
      <AppSelect
        :model-value="query.assignee"
        label="Исполнитель"
        :options="ASSIGNEE_SELECT_OPTIONS"
        @update:model-value="patch({ assignee: $event as AssigneeFilter })"
      />
    </div>

    <div class="w-[200px]">
      <AppSelect
        :model-value="query.sort"
        label="Сортировка"
        :options="SORT_OPTIONS"
        @update:model-value="patch({ sort: $event as SortMode })"
      />
    </div>
  </div>
</template>
