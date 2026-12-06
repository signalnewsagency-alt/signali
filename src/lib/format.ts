// ყველა თარიღი თბილისის დროით
export const TZ = 'Asia/Tbilisi'

/** "კვირა, 6 დეკემბერი, 2026" */
export const formatLongDate = (d: Date | string = new Date()) =>
  new Intl.DateTimeFormat('ka-GE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  }).format(new Date(d))

/** "6 დეკემბერი, 2026, 15:03" */
export const formatDateTime = (d: Date | string) =>
  new Intl.DateTimeFormat('ka-GE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TZ,
  }).format(new Date(d))

/** "15:03" */
export const formatTime = (d: Date | string) =>
  new Intl.DateTimeFormat('ka-GE', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(
    new Date(d),
  )

/** "6 დეკ." თუ დღეს არაა, თორემ "15:03" */
export const formatFeedStamp = (d: Date | string) => {
  const date = new Date(d)
  return dayKey(date) === dayKey(new Date())
    ? formatTime(date)
    : new Intl.DateTimeFormat('ka-GE', { day: 'numeric', month: 'short', timeZone: TZ }).format(date)
}

/** "2026-12-06": ნახვების დღიური გასაღები */
export const dayKey = (d: Date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d)
