/** The day and the time on the clock in Warsaw, whatever the season. */
export function warsaw(ms: number): { date: string; time: string } {
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return { date: `${part.year}-${part.month}-${part.day}`, time: `${part.hour}:${part.minute}` };
}

/** Two schedules fire each morning; the one that is 7:30 in Warsaw prepares the issue, and it leaves half an hour later. */
export function planFor(scheduledTime: number): { date: string; sendAt: number } | null {
  const { date, time } = warsaw(scheduledTime);
  return time === '07:30' ? { date, sendAt: scheduledTime + 30 * 60_000 } : null;
}
