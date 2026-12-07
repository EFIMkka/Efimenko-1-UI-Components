import type {
  AssigneeFilter,
  PriorityFilter,
  RequestPriority,
  SortMode,
  StatusFilter,
  WorkRequest,
} from '~/utils/types'
import { PRIORITY_WEIGHT, STATUS_META } from '~/utils/constants'
import { MOCK_REQUESTS } from '~/utils/mock-data'

/** Ключи для фильтров списка заявок */
export interface RequestQuery {
  search: string
  status: StatusFilter
  priority: PriorityFilter
  assignee: AssigneeFilter
  sort: SortMode
}

/** Имитация сетевой задержки, мс */
const NETWORK_DELAY = 700

/**
 * Хранилище заявок на mock-данных.
 * Имитирует сетевую задержку и ошибку загрузки, чтобы в интерфейсе
 * были видны состояния loading / error / empty.
 */
export function useRequests() {
  const requests = useState<WorkRequest[]>('requests:all', () => [])
  const loading = useState<boolean>('requests:loading', () => false)
  const error = useState<string>('requests:error', () => '')

  /**
   * Имитация загрузки списка заявок с сервера.
   * @param simulateError — демо-флаг: имитирует сбой сети.
   */
  async function load(simulateError = false): Promise<void> {
    loading.value = true
    error.value = ''
    await new Promise((resolve) => setTimeout(resolve, NETWORK_DELAY))
    try {
      if (simulateError) {
        throw new Error('Network error')
      }
      // Глубокая копия, чтобы локальные изменения (комментарии, статусы) не мутировали mock
      requests.value = JSON.parse(JSON.stringify(MOCK_REQUESTS)) as WorkRequest[]
    } catch {
      error.value = 'Сервис временно недоступен, попробуйте ещё раз.'
    } finally {
      loading.value = false
    }
  }

  /** Заявка по номеру (из уже загруженных, иначе сразу из mock — без задержки) */
  function getById(id: string): WorkRequest | undefined {
    return (
      requests.value.find((r) => r.id === id) ?? MOCK_REQUESTS.find((r) => r.id === id)
    )
  }

  /** Добавление комментария (локально) */
  function addComment(id: string, text: string, author: string): void {
    const request = requests.value.find((r) => r.id === id)
    if (!request) return
    const now = new Date().toISOString()
    request.comments.push({
      id: `c-${Date.now()}`,
      author,
      role: 'Оператор',
      text,
      at: now,
      own: true,
    })
    request.timeline.push({
      id: `t-${Date.now()}`,
      type: 'comment',
      title: 'Добавлен комментарий',
      description: text.length > 80 ? `${text.slice(0, 80)}…` : text,
      actor: author,
      at: now,
    })
    request.updatedAt = now
  }

  /** Смена статуса (локально) */
  function setStatus(id: string, status: WorkRequest['status'], actor: string): void {
    const request = requests.value.find((r) => r.id === id)
    if (!request || request.status === status) return
    const previous = request.status
    request.status = status
    const now = new Date().toISOString()
    request.updatedAt = now
    request.timeline.push({
      id: `t-${Date.now()}`,
      type: status === 'done' || status === 'closed' ? 'closed' : 'status',
      title:
        status === 'done'
          ? 'Заявка решена'
          : status === 'closed'
            ? 'Заявка закрыта'
            : `Статус изменён: ${STATUS_META[previous].label} → ${STATUS_META[status].label}`,
      actor,
      at: now,
    })
  }

  /** Назначение исполнителя (локально) */
  function setAssignee(id: string, assignee: string, actor: string): void {
    const request = requests.value.find((r) => r.id === id)
    if (!request) return
    request.assignee = assignee
    const now = new Date().toISOString()
    request.updatedAt = now
    request.timeline.push({
      id: `t-${Date.now()}`,
      type: 'assigned',
      title: 'Назначен исполнитель',
      description: assignee,
      actor,
      at: now,
    })
  }

  /**
   * Полная фильтрация списка: поиск по номеру/названию, статус,
   * приоритет, исполнитель + сортировка.
   */
  function applyQuery(list: WorkRequest[], query: RequestQuery): WorkRequest[] {
    const search = query.search.trim().toLowerCase()
    const filtered = list.filter((r) => {
      const matchesSearch =
        !search ||
        r.title.toLowerCase().includes(search) ||
        r.id.toLowerCase().replace('req-', '#').includes(search) ||
        r.id.toLowerCase().includes(search)
      const matchesStatus = query.status === 'all' || r.status === query.status
      const matchesPriority = query.priority === 'all' || r.priority === query.priority
      const matchesAssignee =
        query.assignee === 'all' ||
        (query.assignee === 'unassigned' ? r.assignee === null : r.assignee === query.assignee)
      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee
    })

    const sorted = [...filtered]
    switch (query.sort) {
      case 'newest':
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        break
      case 'oldest':
        sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        break
      case 'deadline':
        sorted.sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999'))
        break
      case 'priority':
        sorted.sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority])
        break
    }
    return sorted
  }

  return { requests, loading, error, load, getById, addComment, setStatus, setAssignee, applyQuery }
}

/** Нормализация приоритета для отображения */
export function priorityLabel(priority: RequestPriority): string {
  const labels: Record<RequestPriority, string> = {
    low: 'Низкий',
    normal: 'Обычный',
    high: 'Высокий',
    critical: 'Критический',
  }
  return labels[priority]
}
