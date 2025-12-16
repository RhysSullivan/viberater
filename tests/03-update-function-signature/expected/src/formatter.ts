export function formatDate(date: Date): string {
  return date.toLocaleDateString();
}

export function formatDateWithTime(date: Date): string {
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
}
