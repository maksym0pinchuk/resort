/**
 * Computes the visible ISO date range for a given anchor date and view mode.
 *
 * @param {string} date — ISO date string, e.g. '2025-06-10'
 * @param {'day'|'week'|'month'} view
 * @returns {{ start: string, end: string }}
 */
export default function resolveVisibleRange(date, view) {
  const anchor = new Date(date + 'T00:00:00');

  if (view === 'day') {
    return {
      start: toISO(anchor),
      end:   toISO(anchor),
    };
  }

  if (view === 'week') {
    const monday = startOfWeek(anchor);
    const sunday = addDays(monday, 6);
    return { start: toISO(monday), end: toISO(sunday) };
  }

  if (view === 'month') {
    const firstDay = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const lastDay  = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    return { start: toISO(firstDay), end: toISO(lastDay) };
  }

  throw new Error(`Unknown view: ${view}`);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function startOfWeek(date) {
  const d   = new Date(date);
  const day = d.getDay();
  // Monday-anchored (ISO week)
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  return d;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function toISO(date) {
  return date.toISOString().slice(0, 10);
}
