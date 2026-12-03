type CalendarDate = { year: number; month: number; day: number };

function calendarDate(value: string | Date): CalendarDate | null {
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) return null;
    return { year: value.getFullYear(), month: value.getMonth() + 1, day: value.getDate() };
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth) return null;
  return { year, month, day };
}

/**
 * Calcule la valeur vénale selon la règle transmise pour DigiAssur Maroc.
 * `today` est injectable pour rendre les tests de mois complets déterministes.
 */
export function calculateValeurVenale(valeurNeuf: number, dateMec?: string | Date, today: Date = new Date()): number {
  if (!Number.isFinite(valeurNeuf) || valeurNeuf <= 0 || !dateMec || !Number.isFinite(today.getTime())) return valeurNeuf;
  const firstRegistration = calendarDate(dateMec);
  if (!firstRegistration) return valeurNeuf;
  const currentDate = calendarDate(today);
  if (!currentDate) return valeurNeuf;

  let months = (currentDate.year - firstRegistration.year) * 12 + (currentDate.month - firstRegistration.month);
  if (currentDate.day < firstRegistration.day) months -= 1;
  months = Math.max(0, months);

  let valeurVenale = valeurNeuf;
  if (months > 54) {
    valeurVenale = valeurNeuf * 0.54;
  } else {
    for (let month = 1; month <= months; month += 1) {
      const monthlyRate = month <= 12 ? 0.015 : 0.01;
      valeurVenale -= valeurVenale * monthlyRate;
    }
  }
  return Math.round(valeurVenale);
}
