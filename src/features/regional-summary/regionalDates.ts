// Dates as the regional summary writes them: "Oct 1, 2020 to Jan 1, 2022".

const dayFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export const utcDate = (date: string) => new Date(`${date}T00:00:00Z`)

/** A start and end date, naming the start's year only when it differs from the end's. */
export function formatDateRange(start: string, end: string) {
  const [from, to] = [utcDate(start), utcDate(end)]
  const fromYear = from.getUTCFullYear() === to.getUTCFullYear() ? '' : `, ${from.getUTCFullYear()}`
  return `${dayFormat.format(from)}${fromYear} to ${dayFormat.format(to)}, ${to.getUTCFullYear()}`
}
