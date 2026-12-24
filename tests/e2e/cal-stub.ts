import type { Page } from '@playwright/test';

/**
 * A stand-in for Cal.com's public API (apps/revolution-home/src/book-cal.ts). No test may reach the real one: a
 * POST there books a real call. Register it after any catch-all route, because Playwright asks the last route first.
 */
export interface CalStub {
  /** Bodies of the bookings the page sent. */
  bookings: Record<string, any>[];
  slotReads: number;
  /** 'ok', 'down' (no answer) or 'none' (no free times). */
  slots: 'ok' | 'down' | 'none';
  /** 'ok', 'taken', 'refused' or 'silent' (no answer). */
  booking: 'ok' | 'taken' | 'refused' | 'silent';
  /** Free times as ISO strings. */
  free: string[];
}

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

export async function stubCal(page: Page): Promise<CalStub> {
  const cal: CalStub = {
    bookings: [], slotReads: 0, slots: 'ok', booking: 'ok',
    free: [2, 3, 6, 9].flatMap((n) => ['08:00', '09:30', '13:00', '16:30'].map((t) => `${day(n)}T${t}:00.000Z`)),
  };
  await page.route('https://api.cal.com/**', async (route) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    const answer = (status: number, body: unknown) => route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (route.request().url().includes('/v2/slots')) {
      cal.slotReads += 1;
      if (cal.slots === 'down') return route.abort();
      const data: Record<string, { start: string }[]> = {};
      if (cal.slots === 'ok') for (const start of cal.free) (data[start.slice(0, 10)] ??= []).push({ start });
      return answer(200, { status: 'success', data });
    }
    const body = route.request().postDataJSON();
    cal.bookings.push(body);
    if (cal.booking === 'silent') return route.abort();
    if (cal.booking === 'refused') return answer(400, { status: 'error', error: { message: 'no' } });
    if (cal.booking === 'taken') {
      cal.free = cal.free.filter((s) => s !== body.start);
      return answer(409, { status: 'error', error: { message: 'User either already has booking at this time or is not available' } });
    }
    return answer(201, { status: 'success', data: { uid: 'stub-uid', start: body.start } });
  });
  return cal;
}
