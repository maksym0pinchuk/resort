import dayjs from "dayjs";

/**
 * Groups and sorts event order items into day buckets for the schedule view.
 *
 * @param {Array} items - from listAllEventOrdersWithServices
 * @returns {{ datedGroups: Array, undatedItems: Array, eventDays: Set<string> }}
 */
export function groupAndSortEvents(items) {
  const withDate = items.filter((i) => i.timeRange?.start != null);
  const undatedItems = items
    .filter((i) => !i.timeRange?.start)
    .sort((a, b) => (a.title ?? "").localeCompare(b.title ?? "", "uk"));

  withDate.sort((a, b) => dayjs(a.timeRange.start).diff(dayjs(b.timeRange.start)));

  const map = new Map();
  for (const item of withDate) {
    const key = dayjs(item.timeRange.start).format("YYYY-MM-DD");
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }

  const datedGroups = Array.from(map.entries()).map(([dateKey, events]) => ({
    dateKey,
    date: dayjs(dateKey),
    events,
  }));

  const eventDays = new Set(map.keys());

  return { datedGroups, undatedItems, eventDays };
}

/**
 * Formats an event's time range for display.
 * @param {{ timeRange?: { start?: string, end?: string } }} event
 * @returns {string}
 */
export function formatTimeRange(event) {
  const start = event.timeRange?.start;
  const end = event.timeRange?.end;
  if (!start) return "Увесь день";

  const startDayjs = dayjs(start);
  if (!end) return startDayjs.format("HH:mm");

  const endDayjs = dayjs(end);
  if (startDayjs.isSame(endDayjs, "day")) {
    return `${startDayjs.format("HH:mm")} – ${endDayjs.format("HH:mm")}`;
  }
  return `${startDayjs.format("DD.MM HH:mm")} – ${endDayjs.format("DD.MM HH:mm")}`;
}
