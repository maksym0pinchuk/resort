import IScheduleRepository             from '../../SchedulePorts/IScheduleRepository.js';
import viewBookingOverviewsInSchedule   from '../../../../resort/applications/event-booking/viewBookingOverviewsInSchedule/index.js';

/**
 * App-specific adapter implementing application port.
 *
 * Loads event overviews for the authenticated user and exposes them as
 * CalendarEntry objects. Range filtering is skipped intentionally —
 * buildCalendarProjection handles windowing, and the mini-calendar needs
 * dots across all dates regardless of the current view.
 */
export default class FirestoreScheduleRepository extends IScheduleRepository {
  #eventOverviewReader;
  #accessControl;
  #authGateway;

  constructor({ eventOverviewReader, accessControl, authGateway }) {
    super();
    this.#eventOverviewReader = eventOverviewReader;
    this.#accessControl       = accessControl;
    this.#authGateway         = authGateway;
  }

  async loadEntries(_context, _range) {
    const session = await this.#authGateway.getSession();
    if (!session) return [];

    return viewBookingOverviewsInSchedule(
      { eventOverviewReader: this.#eventOverviewReader, accessControl: this.#accessControl },
      { userId: session.userId },
    );
  }

  async loadAvailability(_context) {
    return [];
  }
}
