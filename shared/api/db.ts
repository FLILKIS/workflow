import type {
  ApiRequestPriority,
  ApiRequestStatus,
  CommentDto,
  TimelineDto,
} from '../types/api'

function iso(daysAgo: number, hoursAgo = 0): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(date.getHours() - hoursAgo, 0, 0, 0)
  return date.toISOString()
}

function isoIn(daysAhead: number, hoursAhead = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + daysAhead)
  date.setHours(date.getHours() + hoursAhead, 0, 0, 0)
  return date.toISOString()
}

export interface DbUser {
  id: string
  name: string
  shortName: string
  role: string
}

export interface DbCustomer {
  id: string
  name: string
}

export interface DbCategory {
  id: string
  name: string
}

export interface DbRequest {
  id: string
  title?: string
  description?: string
  status?: ApiRequestStatus
  priority?: ApiRequestPriority
  customerId?: string | null
  assigneeId?: string | null
  categoryId?: string | null
  createdBy?: string
  createdAt: string
  updatedAt?: string
  dueDate?: string | null
  comments: CommentDto[]
  timeline: TimelineDto[]
}

export interface ApiDatabase {
  users: DbUser[]
  customers: DbCustomer[]
  categories: DbCategory[]
  requests: DbRequest[]
  nextRequestNumber: number
}

const tl = (id: string, createdAt: string, text: string): TimelineDto => ({ id, createdAt, text })
const cm = (id: string, author: string, createdAt: string, text: string): CommentDto => ({
  id,
  author,
  createdAt,
  text,
})

export function createDatabase(): ApiDatabase {
  const requests: DbRequest[] = [
    {
      id: '1042',
      title: 'Не работает доступ к CRM',
      description:
        'После обновления не удаётся войти в CRM. При попытке входа появляется сообщение «Доступ запрещён». Проблема затрагивает отдел продаж.',
      status: 'new',
      priority: 'high',
      customerId: 'c1',
      assigneeId: null,
      categoryId: 'cat1',
      createdBy: 'Мария Смирнова',
      createdAt: iso(0, 5),
      updatedAt: iso(0, 5),
      dueDate: isoIn(0, 4),
      timeline: [tl('1042-t1', iso(0, 5), 'Мария создала заявку')],
      comments: [cm('1042-c1', 'Мария Смирнова', iso(0, 5), 'Не можем войти с рабочих компьютеров. Нужна помощь.')],
    },
    {
      id: '1041',
      title: 'Ошибка выгрузки отчёта',
      description:
        'При выгрузке квартального отчёта в Excel появляется ошибка «Превышен лимит времени». Выгрузка останавливается на 80%.',
      status: 'new',
      priority: 'critical',
      customerId: 'c2',
      assigneeId: null,
      categoryId: 'cat4',
      createdBy: 'Игорь Волков',
      createdAt: iso(0, 8),
      updatedAt: iso(0, 7),
      dueDate: isoIn(0, 2),
      timeline: [
        tl('1041-t1', iso(0, 8), 'Игорь создал заявку'),
        tl('1041-t2', iso(0, 8), 'Заявка ожидает назначения исполнителя'),
      ],
      comments: [cm('1041-c1', 'Игорь Волков', iso(0, 7), 'Ошибка повторяется стабильно, отчёт нужен к вечеру.')],
    },
    {
      id: '1040',
      title: 'Подключить нового сотрудника',
      description:
        'Новый менеджер по продажам выходит в понедельник. Нужно создать учётную запись, подключить корпоративную почту и выдать доступ к CRM.',
      status: 'assigned',
      priority: 'normal',
      customerId: 'c1',
      assigneeId: 'u1',
      categoryId: 'cat1',
      createdBy: 'Наталья Зотова',
      createdAt: iso(1, 2),
      updatedAt: iso(1, 1),
      dueDate: isoIn(2),
      timeline: [
        tl('1040-t1', iso(1, 2), 'Наталья создала заявку'),
        tl('1040-t2', iso(1, 1), 'Оператор назначил Брунгильду Брунгильдовну'),
      ],
      comments: [
        cm('1040-c1', 'Наталья Зотова', iso(1, 2), 'ФИО нового сотрудника: Орлов Кирилл Дмитриевич, отдел продаж.'),
      ],
    },
    {
      id: '1039',
      title: 'Обновить сертификат',
      description:
        'Срок действия SSL-сертификата сайта компании истекает через 5 дней. Нужно выпустить новый сертификат и установить его на сервер.',
      status: 'waiting',
      priority: 'high',
      customerId: 'c3',
      assigneeId: 'u1',
      categoryId: 'cat2',
      createdBy: 'Игорь Волков',
      createdAt: iso(2, 4),
      updatedAt: iso(1, 5),
      dueDate: isoIn(1),
      timeline: [
        tl('1039-t1', iso(2, 4), 'Игорь создал заявку'),
        tl('1039-t2', iso(2, 3), 'Оператор назначил Брунгильду Брунгильдовну'),
        tl('1039-t3', iso(1, 5), 'Брангильда запросила подтверждение у клиента'),
      ],
      comments: [
        cm('1039-c1', 'Игорь Волков', iso(2, 4), 'Домены: pulse.ru и cabinet.pulse.ru.'),
        cm('1039-c2', 'Брунгильда Б.', iso(1, 5), 'Запросила у клиента доступ к панели регистратора. Ждём ответа.'),
      ],
    },
    {
      id: '1038',
      // Название и клиент намеренно отсутствуют: проверка устойчивости интерфейса
      // к неполным данным (см. макет «Данные · Заявка без названия»).
      description:
        'Организовать ежедневное резервное копирование рабочей станции дизайнера на сетевой диск с хранением копий за 14 дней.',
      status: 'in_progress',
      priority: 'normal',
      customerId: null,
      assigneeId: 'u2',
      categoryId: 'cat2',
      createdBy: 'Игорь Волков',
      createdAt: iso(1, 6),
      updatedAt: iso(0, 3),
      dueDate: isoIn(3),
      timeline: [
        tl('1038-t1', iso(1, 6), 'Игорь создал заявку'),
        tl('1038-t2', iso(1, 5), 'Оператор назначил Олега Смирнова'),
        tl('1038-t3', iso(1, 4), 'Олег начал работу'),
        tl('1038-t4', iso(0, 3), 'Настроено расписание копирования на 02:00'),
      ],
      comments: [cm('1038-c1', 'Олег С.', iso(0, 3), 'Расписание настроено, проверяю первую копию.')],
    },
    {
      id: '1037',
      title: 'Сбой печати документов',
      description:
        'Принтер на третьем этаже не печатает документы из очереди, задания зависают в статусе «Отправка».',
      status: 'resolved',
      priority: 'low',
      customerId: 'c3',
      assigneeId: 'u1',
      categoryId: 'cat2',
      createdBy: 'Мария Смирнова',
      createdAt: iso(3, 2),
      updatedAt: iso(1, 2),
      dueDate: iso(1),
      timeline: [
        tl('1037-t1', iso(3, 2), 'Мария создала заявку'),
        tl('1037-t2', iso(3, 1), 'Оператор назначил Брунгильду Брунгильдовну'),
        tl('1037-t3', iso(3, 1), 'Брангильда начала работу'),
        tl('1037-t4', iso(1, 4), 'Брангильда перезапустила службу печати'),
        tl('1037-t5', iso(1, 2), 'Статус изменён: В работе → Решена'),
      ],
      comments: [
        cm('1037-c1', 'Брунгильда Б.', iso(1, 2), 'Служба печати перезапущена, драйвер обновлён. Проверьте, пожалуйста.'),
      ],
    },
    {
      id: '1036',
      title: 'Изменить права доступа',
      // Описание и срок намеренно отсутствуют
      status: 'new',
      priority: 'normal',
      customerId: 'c1',
      assigneeId: null,
      categoryId: 'cat1',
      createdBy: 'Наталья Зотова',
      createdAt: iso(0, 9),
      updatedAt: iso(0, 9),
      timeline: [tl('1036-t1', iso(0, 9), 'Наталья создала заявку')],
      comments: [],
    },
    {
      id: '1035',
      title: 'Ошибка авторизации в кабинете',
      description:
        'При входе в личный кабинет клиента появляется сообщение «Сессия истекла» сразу после ввода пароля.',
      status: 'assigned',
      priority: 'high',
      customerId: 'c3',
      assigneeId: 'u2',
      categoryId: 'cat1',
      createdBy: 'Игорь Волков',
      createdAt: iso(1, 3),
      updatedAt: iso(0, 6),
      dueDate: isoIn(1),
      timeline: [
        tl('1035-t1', iso(1, 3), 'Игорь создал заявку'),
        tl('1035-t2', iso(1, 2), 'Оператор назначил Олега Смирнова'),
      ],
      comments: [cm('1035-c1', 'Олег С.', iso(0, 6), 'Проверяю логи авторизации, воспроизвожу ошибку.')],
    },
    {
      id: '1034',
      title: 'Подключить почтовый ящик',
      description:
        'Создать корпоративный почтовый ящик для нового сотрудника бухгалтерии и настроить пересылку писем.',
      status: 'closed',
      priority: 'low',
      customerId: 'c2',
      assigneeId: 'u1',
      categoryId: 'cat1',
      createdBy: 'Мария Смирнова',
      createdAt: iso(5, 1),
      updatedAt: iso(3, 2),
      dueDate: iso(3),
      timeline: [
        tl('1034-t1', iso(5, 1), 'Мария создала заявку'),
        tl('1034-t2', iso(5, 1), 'Оператор назначил Брунгильду Брунгильдовну'),
        tl('1034-t3', iso(3, 3), 'Ящик создан'),
        tl('1034-t4', iso(3, 2), 'Статус изменён: В работе → Закрыта'),
      ],
      comments: [cm('1034-c1', 'Брунгильда Б.', iso(3, 2), 'Ящик создан, данные для входа переданы.')],
    },
    {
      id: '1033',
      title: 'Недоступен файловый сервер',
      description:
        'Файловый сервер не отвечает на запросы, сотрудники не могут открыть общие папки. Ошибка «Сетевой путь не найден».',
      status: 'in_progress',
      priority: 'critical',
      customerId: 'c1',
      assigneeId: 'u1',
      categoryId: 'cat2',
      createdBy: 'Игорь Волков',
      createdAt: iso(0, 11),
      updatedAt: iso(0, 2),
      dueDate: isoIn(0, 1),
      timeline: [
        tl('1033-t1', iso(0, 11), 'Игорь создал заявку'),
        tl('1033-t2', iso(0, 10), 'Оператор назначил Брунгильду Брунгильдовну'),
        tl('1033-t3', iso(0, 10), 'Брангильда начала диагностику'),
      ],
      comments: [cm('1033-c1', 'Брунгильда Б.', iso(0,2), 'Проверяю журнал службы и свободное место на диске.')],
    },
    {
      id: '1032',
      title: 'Изменить контакты компании',
      description: 'Обновить в карточке клиента юридический адрес и контактный телефон.',
      status: 'closed',
      priority: 'low',
      customerId: 'c3',
      assigneeId: null,
      categoryId: 'cat5',
      createdBy: 'Мария Смирнова',
      createdAt: iso(6, 2),
      // updatedAt намеренно отсутствует
      dueDate: iso(4),
      timeline: [
        tl('1032-t1', iso(6, 2), 'Мария создала заявку'),
        tl('1032-t2', iso(6, 1), 'Оператор назначил Олега Смирнова'),
        tl('1032-t3', iso(4, 4), 'Данные обновлены'),
        tl('1032-t4', iso(4, 3), 'Статус изменён: В работе → Закрыта'),
      ],
      comments: [cm('1032-c1', 'Олег С.', iso(4, 3), 'Контактные данные обновлены.')],
    },
    {
      id: '1031',
      title: 'Проверить интеграцию',
      description:
        'После обновления API проверить обмен данными между CRM и складской системой, убедиться, что заказы передаются корректно.',
      status: 'waiting',
      priority: 'normal',
      customerId: 'c2',
      assigneeId: 'u1',
      categoryId: 'cat3',
      createdBy: 'Игорь Волков',
      createdAt: iso(3, 5),
      updatedAt: iso(1, 1),
      dueDate: isoIn(1),
      timeline: [
        tl('1031-t1', iso(3, 5), 'Игорь создал заявку'),
        tl('1031-t2', iso(3, 4), 'Оператор назначил Брунгильду Брунгильдовну'),
        tl('1031-t3', iso(1, 1), 'Брангильда запросила тестовый доступ к складу'),
      ],
      comments: [
        cm('1031-c1', 'Брунгильда Б.', iso(1, 1), 'Нужен тестовый ключ API от склада — запрос отправлен клиенту.'),
      ],
    },
    {
      id: '1030',
      title: 'Настроить уведомления о новых заявках',
      description:
        'Настроить отправку уведомлений о новых заявках в рабочий чат отдела продаж. Интеграция настроена, но сообщения не доставляются.',
      status: 'escalated',
      // priority намеренно отсутствует — маппер подставит «Обычный»
      customerId: 'c2',
      assigneeId: 'u2',
      categoryId: 'cat3',
      createdBy: 'Наталья Зотова',
      createdAt: iso(1, 8),
      updatedAt: iso(0, 4),
      dueDate: iso(0),
      timeline: [
        tl('1030-t1', iso(1, 8), 'Наталья создала заявку'),
        tl('1030-t2', iso(1, 7), 'Оператор назначил Олега Смирнова'),
        tl('1030-t3', iso(0, 4), 'Не удалось решить в срок, заявка эскалирована'),
      ],
      comments: [cm('1030-c1', 'Олег С.', iso(0, 4), 'Ошибка на стороне вебхука, передал задачу разработчикам.')],
    },
    {
      id: '1029',
      title: 'Восстановить пароль в личном кабинете',
      description:
        'Клиент не может восстановить пароль: письмо со ссылкой для сброса не приходит на почту.',
      status: 'new',
      priority: 'low',
      customerId: 'c1',
      assigneeId: null,
      // categoryId и dueDate намеренно отсутствуют
      createdBy: 'Мария Смирнова',
      createdAt: iso(0, 12),
      updatedAt: iso(0, 12),
      timeline: [tl('1029-t1', iso(0, 12), 'Мария создала заявку')],
      comments: [
        cm('1029-c1', 'Мария Смирнова', iso(0, 12), 'Почта корпоративная, проверяли папку «Спам» — письма нет.'),
      ],
    },
  ]

  return {
    users: [
      { id: 'u1', name: 'Брунгильда Брунгильдовна', shortName: 'Брунгильда Б.', role: 'Специалист поддержки' },
      { id: 'u2', name: 'Олег Смирнов', shortName: 'Олег С.', role: 'Инженер поддержки' },
    ],
    customers: [
      { id: 'c1', name: 'АО «Вектор»' },
      { id: 'c2', name: 'ООО «Сфера»' },
      { id: 'c3', name: 'ООО «Пульс»' },
    ],
    categories: [
      { id: 'cat1', name: 'Доступ и учётные записи' },
      { id: 'cat2', name: 'Инфраструктура' },
      { id: 'cat3', name: 'Интеграция' },
      { id: 'cat4', name: 'Отчётность' },
      { id: 'cat5', name: 'Документы' },
      { id: 'cat6', name: 'Обращение' },
    ],
    requests,
    nextRequestNumber: 1043,
  }
}

let database: ApiDatabase | null = null

/** Общее хранилище для Nitro-роутов и клиентского fallback-API (на время жизни процесса/вкладки). */
export function getDatabase(): ApiDatabase {
  if (!database) database = createDatabase()
  return database
}
