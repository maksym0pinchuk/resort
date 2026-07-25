/**
 * @typedef {'day'|'week'|'month'} ScheduleView
 *
 * @typedef {{
 *   id:        string,
 *   title:     string,
 *   type:      string,
 *   contextId: string,
 *   timeRange: { start: string, end: string },
 *   status?:   string,
 *   meta?:     object,
 *   source?:   { type: string, refId: string, childRefId?: string },
 * }} CalendarEntry
 *
 * @typedef {{
 *   context:      { type: string, id: string } | null,
 *   date:         string,
 *   view:         ScheduleView,
 *   entries:      CalendarEntry[],
 *   availability: object[],
 *   draft:        { timeRange: { start: string, end: string }, [key: string]: any } | null,
 *   projection:   object | null,
 *   conflicts:    object[],
 *   loading:      { entries: boolean, availability: boolean },
 *   error:        string | null,
 * }} ScheduleState
 */

/**
 * @param {{ date?: string, view?: ScheduleView }} [options]
 * @returns {ScheduleState}
 */
export function createInitialState({ date, view = 'week' } = {}) {
  return {
    context:      null,
    date:         date ?? new Date().toISOString().slice(0, 10),
    view,
    entries:      [],
    availability: [],
    draft:        null,
    projection:   null,
    conflicts:    [],
    loading:      { entries: false, availability: false },
    error:        null,
  };
}
