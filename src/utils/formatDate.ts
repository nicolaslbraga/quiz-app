const pad = (value: number) => String(value).padStart(2, '0');

/** Formats a timestamp as DD/MM/YYYY HH:MM. */
export function formatDate(timestamp: number) {
  const date = new Date(timestamp);
  const day = [pad(date.getDate()), pad(date.getMonth() + 1), date.getFullYear()].join('/');

  return `${day} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
