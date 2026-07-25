import resolveVisibleRange from './resolveVisibleRange.js';

// ─── Slot configuration ────────────────────────────────────────────────────────

const SLOT_DURATION_HOURS = 1;

// ─── Main projection builder ───────────────────────────────────────────────────

/**
 * Builds the calendar projection consumed directly by the UI.
 *
 * Pipeline:
 *   range → days → slots per day → entries per slot
 *
 * @param {{
 *   date:         string,
 *   view:         'day'|'week'|'month',
 *   entries:      import('../ScheduleSession/ScheduleState.js').CalendarEntry[],
 *   availability: object[],
 * }} params
 * @returns {{
 *   days: Array<{
 *     date: string,
 *     slots: Array<{ timeRange: { start: string, end: string }, entries: object[], isAvailable: boolean }>
 *   }>
 * }}
 */
export default function buildCalendarProjection({ date, view, entries, availability }) {
  const range = resolveVisibleRange(date, view);
  const days  = enumerateDays(range.start, range.end);

  return {
    days: days.map(dayISO => ({
      date:  dayISO,
      slots: buildDaySlots(dayISO, entries, availability, view),
    })),
  };
}

// ─── Day enumeration ───────────────────────────────────────────────────────────

function enumerateDays(startISO, endISO) {
  const days   = [];
  const cursor = new Date(startISO + 'T00:00:00');
  const end    = new Date(endISO   + 'T00:00:00');

  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

// ─── Slot construction ────────────────────────────────────────────────────────

function buildDaySlots(dayISO, entries, availability, view) {
  // Month view: one aggregate slot per day
  if (view === 'month') {
    const dayEntries = entriesForDay(dayISO, entries);
    return [{
      timeRange:   { start: `${dayISO}T00:00:00.000Z`, end: `${dayISO}T23:59:59.000Z` },
      entries:     dayEntries,
      isAvailable: isSlotAvailable({ start: `${dayISO}T00:00:00.000Z`, end: `${dayISO}T23:59:59.000Z` }, availability),
    }];
  }

  // Day / week view: hourly slots
  const slots = [];

  for (let hour = 0; hour < 24; hour += SLOT_DURATION_HOURS) {
    const slotStart = new Date(`${dayISO}T${pad(hour)}:00:00`);
    const slotEnd   = new Date(`${dayISO}T${pad(hour + SLOT_DURATION_HOURS - 1)}:59:59`);

    const timeRange = {
      start: slotStart.toISOString(),
      end:   slotEnd.toISOString(),
    };

    slots.push({
      timeRange,
      entries:     entriesInRange(timeRange, entries),
      isAvailable: isSlotAvailable(timeRange, availability),
    });
  }

  return slots;
}

// ─── Entry filtering ───────────────────────────────────────────────────────────

function entriesForDay(dayISO, entries) {
  return entries.filter(e => {
    if (!e.timeRange?.start) return false;
    return e.timeRange.start.slice(0, 10) === dayISO;
  });
}

function entriesInRange(slotRange, entries) {
  const slotStart = new Date(slotRange.start).getTime();
  const slotEnd   = new Date(slotRange.end).getTime();

  return entries.filter(e => {
    if (!e.timeRange?.start || !e.timeRange?.end) return false;
    const es = new Date(e.timeRange.start).getTime();
    const ee = new Date(e.timeRange.end).getTime();
    return es < slotEnd && ee > slotStart;
  });
}

// ─── Availability check ────────────────────────────────────────────────────────

function isSlotAvailable(slotRange, availability) {
  if (!availability || availability.length === 0) return true;

  const slotStart = new Date(slotRange.start).getTime();
  const slotEnd   = new Date(slotRange.end).getTime();

  return availability.some(av => {
    if (!av.start || !av.end) return false;
    const avStart = new Date(av.start).getTime();
    const avEnd   = new Date(av.end).getTime();
    return avStart <= slotStart && avEnd >= slotEnd;
  });
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function pad(n) {
  return String(Math.min(n, 23)).padStart(2, '0');
}
