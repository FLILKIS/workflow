import type {
  Category,
  Customer,
  ApiRequestComment,
  RequestDetail,
  RequestHistoryEntry,
  ApiRequestPriority,
  ApiRequestStatus,
  User,
} from '../../app/types/api'

export const users: User[] = [
  { id: 1, name: 'Брунгильда Брунгильдовна', shortName: 'Брунгильда Б.', email: 'brungilda@workflow.ru', role: 'Исполнитель' },
  { id: 2, name: 'Олег Соколов', shortName: 'Олег С.', email: 'oleg@workflow.ru', role: 'Исполнитель' },
  { id: 3, name: 'Мария Смирнова', shortName: 'Мария С.', email: 'maria@workflow.ru', role: 'Клиент' },
  { id: 4, name: 'Александра Константиновна Рождественская-Соколова', shortName: 'Александра К.', email: 'aleksandra@workflow.ru', role: 'Исполнитель' },
  { id: 5, name: 'Анна Ковалёва', shortName: 'АК', email: 'anna@workflow.ru', role: 'Оператор' },
]

export const customers: Customer[] = [
  { id: 1, name: 'АО «Вектор»', company: 'Вектор', phone: '+7 495 100-10-03', email: 'office@vector.ru' },
  { id: 2, name: 'ООО «Сфера»', company: 'Сфера', phone: '+7 495 100-10-12', email: 'info@sfera.ru' },
  { id: 3, name: 'ООО «Пульс»', company: 'Пульс', phone: '+7 495 100-10-21' },
  { id: 4, name: 'ООО «Ромашка»', company: 'Ромашка', email: 'info@romashka.ru' },
  { id: 5, name: 'АО «Север»', company: 'Север', phone: '+7 495 100-10-04' },
]

export const categories: Category[] = [
  { id: 1, name: 'Доступ и учётные записи', color: '#79CEE8' },
  { id: 2, name: 'Оборудование', color: '#BBB6FF' },
  { id: 3, name: 'Документы', color: '#80E1B3' },
  { id: 4, name: 'Сеть и связь', color: '#FFD482' },
  { id: 5, name: 'Отчётность', color: '#FF91AE' },
]

interface SeedRow {
  number: number
  title?: string
  status: ApiRequestStatus
  priority: ApiRequestPriority
  customerId?: number
  assigneeId?: number
  categoryId: number
}

// 24 заявки #1042…#1019 — как в макете (2 страницы по 12)
const ROWS: SeedRow[] = [
  { number: 1042, title: 'Не работает доступ к CRM', status: 'new', priority: 'high', customerId: 1, categoryId: 1 },
  { number: 1041, title: 'Ошибка выгрузки отчёта', status: 'new', priority: 'critical', customerId: 2, categoryId: 5 },
  { number: 1040, title: 'Подключить нового сотрудника', status: 'assigned', priority: 'normal', customerId: 1, assigneeId: 1, categoryId: 1 },
  { number: 1039, title: 'Обновить сертификат', status: 'waiting', priority: 'high', customerId: 3, assigneeId: 1, categoryId: 4 },
  { number: 1038, status: 'in_progress', priority: 'normal', assigneeId: 2, categoryId: 5 },
  { number: 1037, title: 'Сбой печати документов', status: 'resolved', priority: 'low', customerId: 3, assigneeId: 1, categoryId: 2 },
  { number: 1036, title: 'Изменить права доступа', status: 'new', priority: 'normal', customerId: 1, categoryId: 1 },
  { number: 1035, title: 'Ошибка авторизации в кабинете', status: 'assigned', priority: 'high', customerId: 3, assigneeId: 2, categoryId: 1 },
  { number: 1034, title: 'Подключить почтовый ящик', status: 'closed', priority: 'low', customerId: 2, assigneeId: 1, categoryId: 4 },
  { number: 1033, title: 'Недоступен файловый сервер', status: 'in_progress', priority: 'critical', customerId: 1, assigneeId: 1, categoryId: 4 },
  { number: 1032, title: 'Изменить контакты компании', status: 'closed', priority: 'low', customerId: 3, assigneeId: 2, categoryId: 1 },
  { number: 1031, title: 'Проверить интеграцию', status: 'waiting', priority: 'normal', customerId: 2, assigneeId: 1, categoryId: 5 },
  { number: 1030, title: 'Настроить VPN', status: 'new', priority: 'high', customerId: 1, categoryId: 4 },
  { number: 1029, title: 'Заменить картридж принтера', status: 'new', priority: 'critical', customerId: 2, categoryId: 2 },
  { number: 1028, title: 'Восстановить доступ к почте', status: 'assigned', priority: 'normal', customerId: 3, assigneeId: 1, categoryId: 1 },
  { number: 1027, title: 'Обновить антивирус', status: 'waiting', priority: 'high', customerId: 3, assigneeId: 2, categoryId: 2 },
  { number: 1026, title: 'Подключить второй монитор', status: 'in_progress', priority: 'normal', customerId: 1, assigneeId: 2, categoryId: 2 },
  { number: 1025, title: 'Проверить резервную копию', status: 'resolved', priority: 'low', customerId: 2, assigneeId: 1, categoryId: 5 },
  { number: 1024, title: 'Настроить общую папку', status: 'assigned', priority: 'high', customerId: 1, assigneeId: 1, categoryId: 4 },
  { number: 1023, title: 'Продлить сертификат', status: 'assigned', priority: 'high', customerId: 3, assigneeId: 2, categoryId: 4 },
  { number: 1022, title: 'Подключить IP-телефон', status: 'new', priority: 'critical', customerId: 2, categoryId: 2 },
  { number: 1021, title: 'Исправить печать счетов', status: 'in_progress', priority: 'critical', customerId: 1, assigneeId: 1, categoryId: 3 },
  { number: 1020, title: 'Настроить права в CRM', status: 'closed', priority: 'low', customerId: 3, assigneeId: 2, categoryId: 1 },
  { number: 1019, title: 'Проверить синхронизацию', status: 'waiting', priority: 'normal', customerId: 2, assigneeId: 1, categoryId: 5 },
]

function makeComments(number: number): ApiRequestComment[] {
  if (number !== 1042) {
    return [
      { id: number * 10 + 1, authorName: 'Мария Смирнова', createdAt: '2026-10-05T09:14:00+03:00', text: 'Не можем войти с рабочих компьютеров. Нужна помощь.' },
    ]
  }
  return [
    { id: 10421, authorName: 'Мария Смирнова', createdAt: '2026-10-05T09:14:00+03:00', text: 'Не можем войти с рабочих компьютеров. Нужна помощь.' },
    { id: 10422, authorName: 'Брунгильда Брунгильдовна', createdAt: '2026-10-05T09:25:00+03:00', text: 'Заявку приняла. Проверяем права доступа.' },
    { id: 10423, authorName: 'Брунгильда Брунгильдовна', createdAt: '2026-10-05T10:05:00+03:00', text: 'Нашла причину: после обновления сбросилась группа доступа.' },
  ]
}

function makeHistory(number: number, assigneeId?: number): RequestHistoryEntry[] {
  const items: RequestHistoryEntry[] = [
    { id: number * 100 + 1, createdAt: '2026-10-05T09:14:00+03:00', text: 'Мария создала заявку' },
  ]
  if (assigneeId) {
    const assignee = users.find((u) => u.id === assigneeId)
    items.push({ id: number * 100 + 2, createdAt: '2026-10-05T09:25:00+03:00', text: `Оператор назначил ${assignee?.name ?? 'исполнителя'}` })
    items.push({ id: number * 100 + 3, createdAt: '2026-10-05T10:00:00+03:00', text: `${assignee?.shortName ?? 'Исполнитель'} начал работу` })
  }
  return items
}

export const requests: RequestDetail[] = ROWS.map((row, index) => {
  const id = row.number
  // #1042 — самая новая (5 октября, 09:14 МСК), каждая следующая старше на 3 часа
  const base = Date.UTC(2026, 9, 5, 6, 14)
  const created = new Date(base - index * 3 * 60 * 60 * 1000)
  const updated = new Date(created.getTime() + ((index + 1) * 25) * 60 * 1000)
  const customer = row.customerId !== undefined ? customers.find((c) => c.id === row.customerId) : undefined
  const category = categories.find((c) => c.id === row.categoryId)
  const assignee = row.assigneeId !== undefined ? users.find((u) => u.id === row.assigneeId) : undefined

  return {
    id,
    number: `#${row.number}`,
    title: row.title, // у #1038 намеренно отсутствует
    status: row.status,
    priority: row.priority,
    createdAt: created.toISOString(),
    updatedAt: updated.toISOString(),
    categoryId: row.categoryId,
    customerId: row.customerId, // у #1038 намеренно отсутствует
    assigneeId: row.assigneeId,
    description:
      row.number === 1042
        ? 'После обновления не удаётся войти в CRM. При попытке входа появляется сообщение «Доступ запрещён». Проблема затрагивает отдел продаж.'
        : `Описание обращения ${row.number}: требуется помощь специалиста по теме «${row.title ?? 'без названия'}».`,
    category,
    customer,
    assignee,
    author: users.find((u) => u.id === 3),
    deadlineAt: row.status === 'closed' || row.status === 'resolved' ? undefined : '2026-10-05T13:14:00+03:00',
    comments: makeComments(row.number),
    history: makeHistory(row.number, row.assigneeId),
  }
})

/** Одноразовый симулятор ошибок для проверки 429/500 и повтора запроса. */
const consumedSimulations = new Set<string>()

export function consumeSimulation(simulate: string | undefined): number | null {
  if (!simulate) return null
  const code = Number(simulate)
  if (code !== 429 && code !== 500) return null
  // Ошибка воспроизводится один раз: следующий (повторный) запрос с тем же
  // параметром пройдёт успешно — так проверяется кнопка «Повторить».
  if (consumedSimulations.has(simulate)) {
    consumedSimulations.delete(simulate)
    return null
  }
  consumedSimulations.add(simulate)
  return code
}