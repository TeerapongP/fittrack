const dayMilliseconds = 86_400_000;

export function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export function calendarDate(timestamp: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(timestamp);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function dateDaysBefore(date: string, days: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) - days * dayMilliseconds)
    .toISOString().slice(0, 10);
}

export function subscribeClock(listener: () => void) {
  const timer = window.setInterval(listener, 30_000);
  window.addEventListener("focus", listener);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", listener);
  };
}
