/**
 * Detects temporal overlaps between a draft entry and existing calendar entries.
 *
 * A conflict exists when draft.timeRange overlaps entry.timeRange:
 *   overlap = draftStart < entryEnd && draftEnd > entryStart
 *
 * @param {{ timeRange: { start: string, end: string }, [key: string]: any }} draft
 * @param {import('../ScheduleSession/ScheduleState.js').CalendarEntry[]} entries
 * @returns {Array<{ entry: object, overlap: { start: string, end: string } }>}
 */
export default function detectConflicts(draft, entries) {
  if (!draft?.timeRange?.start || !draft?.timeRange?.end) return [];

  const draftStart = new Date(draft.timeRange.start).getTime();
  const draftEnd   = new Date(draft.timeRange.end).getTime();

  const conflicts = [];

  for (const entry of entries) {
    if (!entry.timeRange?.start || !entry.timeRange?.end) continue;

    const entryStart = new Date(entry.timeRange.start).getTime();
    const entryEnd   = new Date(entry.timeRange.end).getTime();

    if (overlaps(draftStart, draftEnd, entryStart, entryEnd)) {
      conflicts.push({
        entry,
        overlap: {
          start: new Date(Math.max(draftStart, entryStart)).toISOString(),
          end:   new Date(Math.min(draftEnd,   entryEnd)).toISOString(),
        },
      });
    }
  }

  return conflicts;
}

function overlaps(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && aEnd > bStart;
}
