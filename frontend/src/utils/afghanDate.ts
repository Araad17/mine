export const AFGHAN_MONTHS = [
  'حمل',
  'ثور',
  'جوزا',
  'سرطان',
  'اسد',
  'سنبله',
  'میزان',
  'عقرب',
  'قوس',
  'جدی',
  'دلو',
  'حوت',
] as const;

export interface AfghanDateParts {
  year: number;
  month: number;
  day: number;
}

const afghanFormatter = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export function afghanParts(value: string | Date): AfghanDateParts {
  const date = typeof value === 'string'
    ? new Date(`${value.slice(0, 10)}T12:00:00`)
    : value;
  const parts = afghanFormatter.formatToParts(date);
  const number = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0');
  return { year: number('year'), month: number('month'), day: number('day') };
}

export function formatAfghanDate(value: string | Date, includeYear = true) {
  const parts = afghanParts(value);
  if (!parts.year) return '';
  const day = String(parts.day).padStart(2, '0');
  const month = AFGHAN_MONTHS[parts.month - 1] ?? '';
  return includeYear ? `${day} ${month} ${parts.year}` : `${day} ${month}`;
}

export function formatAfghanMonth(value: string | Date) {
  const parts = afghanParts(value);
  return `${AFGHAN_MONTHS[parts.month - 1] ?? ''} ${parts.year}`;
}

export function afghanToGregorian(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1) return null;
  const startYear = year + 621;
  for (let gregorianYear = startYear - 1; gregorianYear <= startYear + 1; gregorianYear += 1) {
    for (let gregorianMonth = 1; gregorianMonth <= 12; gregorianMonth += 1) {
      const lastDay = new Date(gregorianYear, gregorianMonth, 0).getDate();
      for (let gregorianDay = 1; gregorianDay <= lastDay; gregorianDay += 1) {
        const date = new Date(gregorianYear, gregorianMonth - 1, gregorianDay, 12);
        const parts = afghanParts(date);
        if (parts.year === year && parts.month === month && parts.day === day) {
          return `${gregorianYear}-${String(gregorianMonth).padStart(2, '0')}-${String(gregorianDay).padStart(2, '0')}`;
        }
      }
    }
  }
  return null;
}
