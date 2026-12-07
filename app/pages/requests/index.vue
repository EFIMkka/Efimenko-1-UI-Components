<script setup lang="ts">
import { Plus, RefreshCw, WifiOff } from 'lucide-vue-next'
import AppButton from '~/components/ui/AppButton.vue'
import StatCard from '~/components/dashboard/StatCard.vue'
import RequestsList from '~/components/requests/RequestsList.vue'
import RequestsFilters from '~/components/requests/RequestsFilters.vue'
import { useRequests, type RequestQuery } from '~/composables/useRequests'

/**
 * Заявки — по макету Figma 1.04 «Все заявки»: заголовок «Рабочий день под контролем»,
 * показатели, кнопка «Создать заявку», фильтры, таблица и пагинация.
 * Состояния: loading (скелетоны), empty, error (mock-сценарий «сбой сети»).
 */
const { requests, loading, error, load, applyQuery } = useRequests()

const PAGE_SIZE = 12

const query = ref<RequestQuery>({
  search: '',
  status: 'all',
  priority: 'all',
  assignee: 'all',
  sort: 'newest',
})
const page = ref(1)

/** Демо-переключатель: имитирует сбой сети при следующей загрузке */
const simulateError = ref(false)

const newCount = computed(() => requests.value.filter((r) => r.status === 'new').length)
const workCount = computed(
  () => requests.value.filter((r) => r.status === 'assigned' || r.status === 'in_progress').length,
)
const pendingCount = computed(() => requests.value.filter((r) => r.status === 'pending').length)
const doneCount = computed(() => requests.value.filter((r) => r.status === 'done').length)

const filtered = computed(() => applyQuery(requests.value, query.value))

const totalPages = computed(() => Math.max(Math.ceil(filtered.value.length / PAGE_SIZE), 1))
const currentPage = computed(() => Math.min(page.value, totalPages.value))
const pageItems = computed(() =>
  filtered.value.slice((currentPage.value - 1) * PAGE_SIZE, currentPage.value * PAGE_SIZE),
)

const rangeLabel = computed(() => {
  if (!filtered.value.length) return 'Показано 0 из 0'
  const from = (currentPage.value - 1) * PAGE_SIZE + 1
  const to = Math.min(currentPage.value * PAGE_SIZE, filtered.value.length)
  return `Показано ${from}–${to} из ${filtered.value.length}`
})

watch(query, () => {
  page.value = 1
})

async function reload() {
  await load(simulateError.value)
}

onMounted(reload)

function resetFilters() {
  query.value = { search: '', status: 'all', priority: 'all', assignee: 'all', sort: 'newest' }
}

useHead(() => ({ title: 'Заявки · WorkFlow' }))
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="flex flex-col gap-1">
      <h1 class="text-2xl leading-9 font-bold text-wf-text">Рабочий день под контролем</h1>
      <p class="text-sm leading-5 text-wf-text-muted" aria-live="polite">
        <template v-if="loading">Загружаем заявки…</template>
        <template v-else-if="error">Данные недоступны</template>
        <template v-else>Заявки, которые требуют вашего внимания</template>
      </p>
    </header>

    <template v-if="!error">
      <!-- Показатели (как на макете) -->
      <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ключевые показатели">
        <StatCard label="Новые заявки" :value="newCount" hint="Ожидают назначения" />
        <StatCard label="В работе" :value="workCount" hint="Назначены исполнителям" />
        <StatCard label="Ожидают ответа" :value="pendingCount" hint="Нужна информация" />
        <StatCard label="Решены" :value="doneCount" hint="За эту неделю" />
      </section>

      <!-- Заголовок секции + кнопка «Создать заявку» -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl leading-7 font-semibold text-wf-text">Заявки</h2>
        <div class="flex flex-wrap items-center gap-2">
          <!-- Демо-переключатель сбоя сети: показывает error-состояние списка -->
          <button
            type="button"
            :aria-pressed="simulateError"
            class="inline-flex cursor-pointer items-center gap-1.5 rounded border px-3 py-2 text-xs font-medium transition duration-150 focus-visible:outline-none"
            :class="
              simulateError
                ? 'border-priority-critical/50 bg-status-work/30 text-priority-critical'
                : 'border-wf-border bg-wf-surface text-wf-text-muted hover:bg-wf-surface-2 hover:text-wf-text'
            "
            :title="
              simulateError
                ? 'Демо-режим включён: следующая загрузка завершится ошибкой'
                : 'Включить демо-режим: имитировать сбой сети при следующей загрузке'
            "
            @click="simulateError = !simulateError; reload()"
          >
            <WifiOff class="size-4" aria-hidden="true" />
            Сбой сети: {{ simulateError ? 'вкл' : 'выкл' }}
          </button>

          <AppButton disabled title="Создание заявок появится на этапе 2, после подключения backend">
            <Plus class="size-4" aria-hidden="true" />
            Создать заявку
          </AppButton>
        </div>
      </div>

      <!-- Фильтры: поиск, статус, приоритет, исполнитель, сортировка -->
      <section class="wf-card p-4" aria-label="Фильтры заявок">
        <RequestsFilters v-model:query="query" />
      </section>

      <!-- Список / скелетоны / пустой результат -->
      <RequestsList
        :requests="pageItems"
        :loading="loading"
        empty-title="Заявки не найдены"
        empty-description="Попробуйте изменить условия отбора или сбросить фильтры."
      >
        <template #empty-action>
          <AppButton variant="secondary" size="sm" @click="resetFilters">Сбросить фильтры</AppButton>
        </template>
      </RequestsList>

      <!-- Пагинация -->
      <nav
        v-if="!loading && filtered.length"
        class="flex flex-wrap items-center justify-between gap-3"
        aria-label="Пагинация списка заявок"
      >
        <p class="text-xs font-medium text-wf-text-muted">{{ rangeLabel }}</p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="cursor-pointer rounded border border-wf-border-strong bg-wf-surface px-3 py-1.5 text-sm font-medium text-wf-text transition hover:bg-wf-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
            :disabled="currentPage <= 1"
            :aria-label="`Предыдущая страница (из ${ totalPages })`"
            @click="page = currentPage - 1"
          >
            ←
          </button>
          <button
            v-for="p in totalPages"
            :key="p"
            type="button"
            class="size-8 cursor-pointer rounded border text-sm font-medium transition disabled:cursor-not-allowed"
            :class="
              p === currentPage
                ? 'wf-action-gradient border-transparent text-white'
                : 'border-wf-border-strong bg-wf-surface text-wf-text hover:bg-wf-surface-2'
            "
            :aria-current="p === currentPage ? 'page' : undefined"
            @click="page = p"
          >
            {{ p }}
          </button>
          <button
            type="button"
            class="cursor-pointer rounded border border-wf-border-strong bg-wf-surface px-3 py-1.5 text-sm font-medium text-wf-text transition hover:bg-wf-surface-2 disabled:cursor-not-allowed disabled:opacity-45"
            :disabled="currentPage >= totalPages"
            :aria-label="`Следующая страница (из ${ totalPages })`"
            @click="page = currentPage + 1"
          >
            →
          </button>
        </div>
      </nav>
    </template>

    <!-- Ошибка загрузки (демо-сценарий «Сбой сети: вкл») — по макету 1.09 -->
    <div v-else class="wf-card flex flex-col items-center gap-4 px-6 py-16 text-center" role="alert">
      <span
        class="flex size-12 items-center justify-center rounded-full bg-status-work/40 text-priority-high"
        aria-hidden="true"
      >
        <WifiOff class="size-6" />
      </span>
      <div>
        <p class="font-semibold text-wf-text">Не удалось загрузить заявки</p>
        <p class="mx-auto mt-1 max-w-sm text-sm text-wf-text-muted">
          Сервис временно недоступен, попробуйте ещё раз.
        </p>
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        <AppButton :loading="loading" @click="reload()">
          <RefreshCw class="size-4" aria-hidden="true" />
          Загрузить ещё раз
        </AppButton>
        <AppButton variant="secondary" @click="simulateError = false; reload()">
          Выключить демо-режим
        </AppButton>
      </div>
      <p class="text-xs text-wf-text-muted">
        Демо-режим «сбой сети» показывает, как интерфейс ведёт себя при ошибке загрузки.
        Текущее состояние:
        <button
          type="button"
          class="cursor-pointer font-medium text-wf-link underline underline-offset-2"
          @click="simulateError = !simulateError"
        >
          {{ simulateError ? 'вкл' : 'выкл' }}
        </button>
      </p>
    </div>
  </div>
</template>
