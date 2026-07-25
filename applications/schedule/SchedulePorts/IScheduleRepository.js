/**
 * Port contract only. No infrastructure imports allowed.
 *
 * Port: IScheduleRepository
 *
 * Provides read access to calendar entries and availability windows for a
 * given context (e.g. a venue, a room, or the entire resort).
 *
 * Implementations live in the infrastructure layer and MUST NOT be imported
 * from domain or application code — inject via DI at composition root.
 */
export default class IScheduleRepository {
  /**
   * Loads all calendar entries for the context within the given date range.
   * Entries may originate from any source (orders, staff shifts, tasks, etc.).
   *
   * @param {{ type: string, id: string }} _context
   * @param {{ start: string, end: string }} _range — ISO date strings
   * @returns {Promise<import('../ScheduleSession/ScheduleState.js').CalendarEntry[]>}
   */
  // eslint-disable-next-line no-unused-vars
  async loadEntries(_context, _range) {
    throw new Error('IScheduleRepository.loadEntries() not implemented');
  }

  /**
   * Loads availability windows for the context (e.g. room open hours, staff
   * shifts). An empty array means "always available".
   *
   * @param {{ type: string, id: string }} _context
   * @returns {Promise<Array<{ start: string, end: string }>>}
   */
  // eslint-disable-next-line no-unused-vars
  async loadAvailability(_context) {
    throw new Error('IScheduleRepository.loadAvailability() not implemented');
  }
}
