<script setup lang="ts">
import AppButton from '~/components/ui/AppButton.vue'
import StatCard from '~/components/dashboard/StatCard.vue'
import RequestsList from '~/components/requests/RequestsList.vue'
import { useRequests } from '~/composables/useRequests'

/**
 * Обзор — по макету Figma 1.03 «Dashboard»: заголовок «Обзор», четыре
 * показателя и таблица «Последние заявки» с кнопкой «Все заявки».
 */
const { requests, loading, error, load } = useRequests()

onMounted(() => {
  if (!requests.value.length) {
    load()
  }
})

const newCount = computed(() => requests.value.filter((r) => r.status === 'new').length)
const workCount = computed(
  () => requests.value.filter((r) => r.status === 'assigned' || r.status === 'in_progress').length,
)
const pendingCount = computed(() => requests.value.filter((r) => r.status === 'pending').length)
const doneCount = computed(
  () => requests.value.filter((r) => r.status === 'done').length,
)

/** Три самые свежие заявки — как в макете (#1042, #1041, #1040) */
const recent = computed(() =>
  [...requests.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3),
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <header class="flex flex-col gap-1">
      <h1 class="text-2xl leading-9 font-bold text-wf-text">Обзор</h1>
      <p class="text-sm leading-5 text-wf-text-muted">Обзор работы поддержки</p>
    </header>

    <!-- Показатели -->
    <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ключевые показатели">
      <StatCard label="Новые заявки" :value="newCount" hint="Ожидают назначения" />
      <StatCard label="В работе" :value="workCount" hint="Назначены исполнителям" />
      <StatCard label="Ожидают ответа" :value="pendingCount" hint="Нужна информация" />
      <StatCard label="Решены" :value="doneCount" hint="За эту неделю" />
    </section>

    <!-- Последние заявки -->
    <section class="flex flex-col gap-4" aria-label="Последние заявки">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl leading-7 font-semibold text-wf-text">Последние заявки</h2>
        <NuxtLink
          to="/requests"
          class="wf-action-gradient inline-flex items-center rounded px-4 py-2.5 text-sm font-medium text-white transition focus-visible:outline-none"
        >
          Все заявки
        </NuxtLink>
      </div>

      <!-- Ошибка загрузки (mock-сценарий) -->
      <div v-if="error" class="wf-card flex flex-col items-center gap-4 px-6 py-12 text-center" role="alert">
        <p class="font-semibold text-wf-text">Не удалось загрузить заявки</p>
        <p class="max-w-sm text-sm text-wf-text-muted">{{ error }}</p>
        <AppButton :loading="loading" @click="load()">Загрузить ещё раз</AppButton>
      </div>

      <RequestsList
        v-else
        :requests="recent"
        :loading="loading"
        empty-title="Заявок пока нет"
        empty-description="Новые обращения появятся здесь, как только поступят."
      />
    </section>
  </div>
</template>
