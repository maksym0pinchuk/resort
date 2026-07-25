/**
 * App-specific adapter implementing application port.
 *
 * @typedef {{
 *   id:         string,
 *   title:      string,
 *   status:     string,
 *   timeRange:  { start: string, end: string },
 *   type:       string,
 *   contextId:  string,
 *   meta?:      object,
 *   source:     { type: string, refId: string, childRefId?: string },
 * }} CalendarEntry
 */

/**
 * Anti-Corruption Layer: maps an OrderDTO to a flat list of CalendarEntry objects.
 *
 * Translates Order domain concepts into generic Schedule entries.
 * Works ONLY with plain DTOs — never imports or touches domain aggregates.
 * Sessions without a timeRange.start are silently dropped (not schedulable).
 *
 * @param {{
 *   id:       string,
 *   title?:   string | null,
 *   status?:  string,
 *   sessions?: Array<{
 *     id:         string,
 *     title?:     string | null,
 *     guestCount?: number,
 *     timeRange?: { start: string, end?: string } | null,
 *   }>,
 * }} orderDTO
 * @returns {CalendarEntry[]}
 */
export default function mapOrderDTOToScheduleEntries(orderDTO) {
  const sessions = orderDTO.sessions ?? [];

  return sessions
    .filter(s => s.timeRange?.start)
    .map(s => ({
      id:        s.id,
      title:     s.title ?? orderDTO.title ?? '',
      type:      'event',
      contextId: orderDTO.contextId ?? 'event',
      timeRange:  {
        start: s.timeRange.start,
        end:   s.timeRange.end ?? s.timeRange.start,
      },
      status: orderDTO.status ?? 'draft',
      meta: {
        guestCount: s.guestCount ?? 0,
      },
      source: {
        type:       'order',
        refId:      orderDTO.id,
        childRefId: s.id,
      },
    }));
}

/**
 * Convenience: maps multiple OrderDTOs at once.
 *
 * @param {object[]} orderDTOs
 * @returns {CalendarEntry[]}
 */
export function mapOrdersToEntries(orderDTOs) {
  return orderDTOs.flatMap(mapOrderDTOToScheduleEntries);
}
