/** Статусы заявки — как в дизайн-системе Figma WorkFlow */
export type RequestStatus = 'new' | 'assigned' | 'in_progress' | 'pending' | 'done' | 'closed'

/** Приоритеты заявки */
export type RequestPriority = 'low' | 'normal' | 'high' | 'critical'

/** Значения фильтра «Статус» (все + конкретный статус) */
export type StatusFilter = RequestStatus | 'all'

/** Значения фильтра «Приоритет» (все + конкретный приоритет) */
export type PriorityFilter = RequestPriority | 'all'

/** Значения фильтра «Исполнитель» */
export type AssigneeFilter = 'all' | 'unassigned' | string

/** Режим сортировки списка заявок */
export type SortMode = 'newest' | 'oldest' | 'deadline' | 'priority'

/** Событие timeline жизненного цикла заявки */
export interface TimelineEvent {
  id: string
  type: 'created' | 'assigned' | 'status' | 'comment' | 'closed' | 'sla'
  title: string
  description?: string
  actor: string
  at: string
}

/** Комментарий к заявке */
export interface RequestComment {
  id: string
  author: string
  role: string
  text: string
  at: string
  own?: boolean
}

/** Заявка */
export interface WorkRequest {
  /** Номер вида «REQ-1042» (в интерфейсе отображается как «#1042») */
  id: string
  title: string
  description: string
  status: RequestStatus
  priority: RequestPriority
  category: string
  /** Клиент-организация, например АО «Вектор» */
  client: string
  author: string
  assignee: string | null
  createdAt: string
  updatedAt: string
  deadline: string | null
  timeline: TimelineEvent[]
  comments: RequestComment[]
}

/** Пользователь приложения */
export interface AppUser {
  name: string
  email: string
  role: string
  initials: string
}
