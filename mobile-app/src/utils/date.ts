export function formatDate(dateString: string | Date | undefined): string {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function toInputDate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}

