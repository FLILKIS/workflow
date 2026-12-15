import type { RequestComment, TimelineEntry, WorkflowRequest } from '~/types/request'

function iso(daysAgo: number, hoursAgo = 0, minutesAgo = 0): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(date.getHours() - hoursAgo, date.getMinutes() - minutesAgo, 0, 0)
  return date.toISOString()
}

function isoIn(daysAhead: number, hoursAhead = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + daysAhead)
  date.setHours(date.getHours() + hoursAhead, 0, 0, 0)
  return date.toISOString()
}

const tl = (text: string, createdAt: string): TimelineEntry => ({
  id: '',
  createdAt,
  text,
})

const cm = (author: string, text: string, createdAt: string): RequestComment => ({
  id: '',
  author,
  createdAt,
  text,
})

function build(request: Omit<WorkflowRequest, 'timeline' | 'comments'> & {
  timeline: TimelineEntry[]
  comments: RequestComment[]
}): WorkflowRequest {
  return {
    ...request,
    timeline: request.timeline.map((item, index) => ({ ...item, id: `${request.id}-t${index + 1}` })),
    comments: request.comments.map((item, index) => ({ ...item, id: `${request.id}-c${index + 1}` })),
  }
}

export const CLIENTS: string[] = ['АО «Вектор»', 'ООО «Сфера»', 'ООО «Пульс»']

export const ASSIGNEES: string[] = ['Брунгильда Б.', 'Олег С.']

export const ASSIGNEE_FULL_NAMES: Record<string, string> = {
  'Брунгильда Б.': 'Брунгильда Брунгильдовна',
  'Олег С.': 'Олег Смирнов',
}

export const MOCK_REQUESTS: WorkflowRequest[] = [
  build({
    id: '1042',
    title: 'Не работает доступ к CRM',
    description:
      'После обновления не удаётся войти в CRM. При попытке входа появляется сообщение «Доступ запрещён». Проблема затрагивает отдел продаж.',
    status: 'new',
    priority: 'high',
    client: 'АО «Вектор»',
    category: 'Доступ и учётные записи',
    assignee: null,
    createdBy: 'Мария Смирнова',
    createdAt: iso(0, 5),
    updatedAt: iso(0, 5),
    dueDate: isoIn(0, 4),
    timeline: [tl('Мария создала заявку', iso(0, 5))],
    comments: [cm('Мария Смирнова', 'Не можем войти с рабочих компьютеров. Нужна помощь.', iso(0, 5))],
  }),
  build({
    id: '1041',
    title: 'Ошибка выгрузки отчёта',
    description:
      'При выгрузке квартального отчёта в Excel появляется ошибка «Превышен лимит времени». Выгрузка останавливается на 80%.',
    status: 'new',
    priority: 'critical',
    client: 'ООО «Сфера»',
    category: 'Отчётность',
    assignee: null,
    createdBy: 'Игорь Волков',
    createdAt: iso(0, 8),
    updatedAt: iso(0, 7),
    dueDate: isoIn(0, 2),
    timeline: [
      tl('Игорь создал заявку', iso(0, 8)),
      tl('Заявка ожидает назначения исполнителя', iso(0, 8)),
    ],
    comments: [cm('Игорь Волков', 'Ошибка повторяется стабильно, отчёт нужен к вечеру.', iso(0, 7))],
  }),
  build({
    id: '1040',
    title: 'Подключить нового сотрудника',
    description:
      'Новый менеджер по продажам выходит в понедельник. Нужно создать учётную запись, подключить корпоративную почту и выдать доступ к CRM.',
    status: 'assigned',
    priority: 'normal',
    client: 'АО «Вектор»',
    category: 'Доступ и учётные записи',
    assignee: 'Брунгильда Б.',
    createdBy: 'Наталья Зотова',
    createdAt: iso(1, 2),
    updatedAt: iso(1, 1),
    dueDate: isoIn(2),
    timeline: [
      tl('Наталья создала заявку', iso(1, 2)),
      tl('Оператор назначил Брунгильду Брунгильдовну', iso(1, 1)),
    ],
    comments: [
      cm('Наталья Зотова', 'ФИО нового сотрудника: Орлов Кирилл Дмитриевич, отдел продаж.', iso(1, 2)),
    ],
  }),
  build({
    id: '1039',
    title: 'Обновить сертификат',
    description:
      'Срок действия SSL-сертификата сайта компании истекает через 5 дней. Нужно выпустить новый сертификат и установить его на сервер.',
    status: 'waiting',
    priority: 'high',
    client: 'ООО «Пульс»',
    category: 'Инфраструктура',
    assignee: 'Брунгильда Б.',
    createdBy: 'Игорь Волков',
    createdAt: iso(2, 4),
    updatedAt: iso(1, 5),
    dueDate: isoIn(1),
    timeline: [
      tl('Игорь создал заявку', iso(2, 4)),
      tl('Оператор назначил Брунгильду Брунгильдовну', iso(2, 3)),
      tl('Брангильда запросила подтверждение у клиента', iso(1, 5)),
    ],
    comments: [
      cm('Игорь Волков', 'Домены: pulse.ru и cabinet.pulse.ru.', iso(2, 4)),
      cm('Брунгильда Б.', 'Запросила у клиента доступ к панели регистратора. Ждём ответа.', iso(1, 5)),
    ],
  }),
  build({
    id: '1038',
    title: 'Настроить резервное копирование',
    description:
      'Организовать ежедневное резервное копирование рабочей станции дизайнера на сетевой диск с хранением копий за 14 дней.',
    status: 'in_progress',
    priority: 'normal',
    client: 'ООО «Сфера»',
    category: 'Инфраструктура',
    assignee: 'Олег С.',
    createdBy: 'Игорь Волков',
    createdAt: iso(1, 6),
    updatedAt: iso(0, 3),
    dueDate: isoIn(3),
    timeline: [
      tl('Игорь создал заявку', iso(1, 6)),
      tl('Оператор назначил Олега Смирнова', iso(1, 5)),
      tl('Олег начал работу', iso(1, 4)),
      tl('Настроено расписание копирования на 02:00', iso(0, 3)),
    ],
    comments: [
      cm('Олег С.', 'Расписание настроено, проверяю первую копию.', iso(0, 3)),
    ],
  }),
  build({
    id: '1037',
    title: 'Сбой печати документов',
    description:
      'Принтер на третьем этаже не печатает документы из очереди, задания зависают в статусе «Отправка».',
    status: 'resolved',
    priority: 'low',
    client: 'ООО «Пульс»',
    category: 'Инфраструктура',
    assignee: 'Брунгильда Б.',
    createdBy: 'Мария Смирнова',
    createdAt: iso(3, 2),
    updatedAt: iso(1, 2),
    dueDate: iso(1),
    timeline: [
      tl('Мария создала заявку', iso(3, 2)),
      tl('Оператор назначил Брунгильду Брунгильдовну', iso(3, 1)),
      tl('Брангильда начала работу', iso(3, 1)),
      tl('Брангильда перезапустила службу печати', iso(1, 4)),
      tl('Статус изменён: В работе → Решена', iso(1, 2)),
    ],
    comments: [
      cm('Брунгильда Б.', 'Служба печати перезапущена, драйвер обновлён. Проверьте, пожалуйста.', iso(1, 2)),
    ],
  }),
  build({
    id: '1036',
    title: 'Изменить права доступа',
    description:
      'Сотруднику отдела аналитики нужен доступ к папке «Отчёты» на сетевом диске только для чтения.',
    status: 'new',
    priority: 'normal',
    client: 'АО «Вектор»',
    category: 'Доступ и учётные записи',
    assignee: null,
    createdBy: 'Наталья Зотова',
    createdAt: iso(0, 9),
    updatedAt: iso(0, 9),
    dueDate: isoIn(2),
    timeline: [tl('Наталья создала заявку', iso(0, 9))],
    comments: [],
  }),
  build({
    id: '1035',
    title: 'Ошибка авторизации в кабинете',
    description:
      'При входе в личный кабинет клиента появляется сообщение «Сессия истекла» сразу после ввода пароля.',
    status: 'assigned',
    priority: 'high',
    client: 'ООО «Пульс»',
    category: 'Доступ и учётные записи',
    assignee: 'Олег С.',
    createdBy: 'Игорь Волков',
    createdAt: iso(1, 3),
    updatedAt: iso(0, 6),
    dueDate: isoIn(1),
    timeline: [
      tl('Игорь создал заявку', iso(1, 3)),
      tl('Оператор назначил Олега Смирнова', iso(1, 2)),
    ],
    comments: [cm('Олег С.', 'Проверяю логи авторизации, воспроизвожу ошибку.', iso(0, 6))],
  }),
  build({
    id: '1034',
    title: 'Подключить почтовый ящик',
    description:
      'Создать корпоративный почтовый ящик для нового сотрудника бухгалтерии и настроить пересылку писем.',
    status: 'closed',
    priority: 'low',
    client: 'ООО «Сфера»',
    category: 'Доступ и учётные записи',
    assignee: 'Брунгильда Б.',
    createdBy: 'Мария Смирнова',
    createdAt: iso(5, 1),
    updatedAt: iso(3, 2),
    dueDate: iso(3),
    timeline: [
      tl('Мария создала заявку', iso(5, 1)),
      tl('Оператор назначил Брунгильду Брунгильдовну', iso(5, 1)),
      tl('Ящик создан', iso(3, 3)),
      tl('Статус изменён: В работе → Закрыта', iso(3, 2)),
    ],
    comments: [cm('Брунгильда Б.', 'Ящик создан, данные для входа переданы.', iso(3, 2))],
  }),
  build({
    id: '1033',
    title: 'Недоступен файловый сервер',
    description:
      'Файловый сервер не отвечает на запросы, сотрудники не могут открыть общие папки. Ошибка «Сетевой путь не найден».',
    status: 'in_progress',
    priority: 'critical',
    client: 'АО «Вектор»',
    category: 'Инфраструктура',
    assignee: 'Брунгильда Б.',
    createdBy: 'Игорь Волков',
    createdAt: iso(0, 11),
    updatedAt: iso(0, 2),
    dueDate: isoIn(0, 1),
    timeline: [
      tl('Игорь создал заявку', iso(0, 11)),
      tl('Оператор назначил Брунгильду Брунгильдовну', iso(0, 10)),
      tl('Брангильда начала диагностику', iso(0, 10)),
    ],
    comments: [cm('Брунгильда Б.', 'Проверяю журнал службы и свободное место на диске.', iso(0, 2))],
  }),
  build({
    id: '1032',
    title: 'Изменить контакты компании',
    description: 'Обновить в карточке клиента юридический адрес и контактный телефон.',
    status: 'closed',
    priority: 'low',
    client: 'ООО «Пульс»',
    category: 'Документы',
    assignee: 'Олег С.',
    createdBy: 'Мария Смирнова',
    createdAt: iso(6, 2),
    updatedAt: iso(4, 3),
    dueDate: iso(4),
    timeline: [
      tl('Мария создала заявку', iso(6, 2)),
      tl('Оператор назначил Олега Смирнова', iso(6, 1)),
      tl('Данные обновлены', iso(4, 4)),
      tl('Статус изменён: В работе → Закрыта', iso(4, 3)),
    ],
    comments: [cm('Олег С.', 'Контактные данные обновлены.', iso(4, 3))],
  }),
  build({
    id: '1031',
    title: 'Проверить интеграцию',
    description:
      'После обновления API проверить обмен данными между CRM и складской системой, убедиться, что заказы передаются корректно.',
    status: 'waiting',
    priority: 'normal',
    client: 'ООО «Сфера»',
    category: 'Интеграция',
    assignee: 'Брунгильда Б.',
    createdBy: 'Игорь Волков',
    createdAt: iso(3, 5),
    updatedAt: iso(1, 1),
    dueDate: isoIn(1),
    timeline: [
      tl('Игорь создал заявку', iso(3, 5)),
      tl('Оператор назначил Брунгильду Брунгильдовну', iso(3, 4)),
      tl('Брангильда запросила тестовый доступ к складу', iso(1, 1)),
    ],
    comments: [
      cm('Брунгильда Б.', 'Нужен тестовый ключ API от склада — запрос отправлен клиенту.', iso(1, 1)),
    ],
  }),
  build({
    id: '1030',
    title: 'Настроить уведомления о новых заявках',
    description:
      'Настроить отправку уведомлений о новых заявках в рабочий чат отдела продаж. Интеграция настроена, но сообщения не доставляются.',
    status: 'escalated',
    priority: 'critical',
    client: 'ООО «Сфера»',
    category: 'Интеграция',
    assignee: 'Олег С.',
    createdBy: 'Наталья Зотова',
    createdAt: iso(1, 8),
    updatedAt: iso(0, 4),
    dueDate: iso(0),
    timeline: [
      tl('Наталья создала заявку', iso(1, 8)),
      tl('Оператор назначил Олега Смирнова', iso(1, 7)),
      tl('Не удалось решить в срок, заявка эскалирована', iso(0, 4)),
    ],
    comments: [
      cm('Олег С.', 'Ошибка на стороне вебхука, передал задачу разработчикам.', iso(0, 4)),
    ],
  }),
  build({
    id: '1029',
    title: 'Восстановить пароль в личном кабинете',
    description:
      'Клиент не может восстановить пароль: письмо со ссылкой для сброса не приходит на почту.',
    status: 'new',
    priority: 'low',
    client: 'АО «Вектор»',
    category: 'Доступ и учётные записи',
    assignee: null,
    createdBy: 'Мария Смирнова',
    createdAt: iso(0, 12),
    updatedAt: iso(0, 12),
    dueDate: isoIn(3),
    timeline: [tl('Мария создала заявку', iso(0, 12))],
    comments: [
      cm('Мария Смирнова', 'Почта корпоративная, проверяли папку «Спам» — письма нет.', iso(0, 12)),
    ],
  }),
]

export const MOCK_CATEGORIES: string[] = [...new Set(MOCK_REQUESTS.map((r) => r.category))]
