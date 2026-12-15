const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

function parse(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value)
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : `${value}`
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** «09:14» */
export function formatTime(value: string | Date): string {
  const date = parse(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** «5 октября, 09:14» — для мета-строки «Создана …» */
export function formatCreatedAt(value: string | Date): string {
  const date = parse(value)
  if (Number.isNaN(date.getTime())) return '—'
  const now = new Date()
  const year = date.getFullYear() === now.getFullYear() ? '' : ` ${date.getFullYear()}`
  const month = MONTHS[date.getMonth()] ?? ''
  return `${date.getDate()} ${month}${year}, ${formatTime(date)}`
}

/** «09:14» для сегодняшних событий, иначе «5 окт., 09:14» */
export function formatEventTime(value: string | Date): string {
  const date = parse(value)
  if (Number.isNaN(date.getTime())) return '—'
  if (sameDay(date, new Date())) return formatTime(date)
  const month = MONTHS[date.getMonth()] ?? ''
  return `${date.getDate()} ${month.slice(0, 3)}, ${formatTime(date)}`
}

/** «Сегодня, 13:14» / «Завтра, 10:00» / «18 декабря, 10:00» — для срока решения */
export function formatDueDate(value: string | Date | undefined): string {
  if (!value) return 'Не установлен'
  const date = parse(value)
  if (Number.isNaN(date.getTime())) return '—'
  const now = new Date()
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  if (sameDay(date, now)) return `Сегодня, ${formatTime(date)}`
  if (sameDay(date, tomorrow)) return `Завтра, ${formatTime(date)}`
  const month = MONTHS[date.getMonth()] ?? ''
  return `${date.getDate()} ${month}, ${formatTime(date)}`
}

export function isOverdue(dueDate: string | Date | undefined, status?: string): boolean {
  if (!dueDate) return false
  if (status === 'resolved' || status === 'closed') return false
  const date = parse(dueDate)
  if (Number.isNaN(date.getTime())) return false
  return date.getTime() < Date.now()
}
