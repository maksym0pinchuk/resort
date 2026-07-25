export class AccessDeniedError extends Error {
  constructor(action, userId) {
    super(`Access denied: userId "${userId}" is not allowed to perform "${action}"`);
    this.name   = 'AccessDeniedError';
    this.action = action;
    this.userId = userId;
  }
}

function compareByStartTime(a, b) {
  if (!a.timeRange) return  1;
  if (!b.timeRange) return -1;
  return new Date(a.timeRange.start) - new Date(b.timeRange.start);
}

function overviewToScheduleEntry(overview) {
  if (!overview.timeRange?.start) return null;

  return {
    id:        overview.id,
    title:     overview.title ?? '',
    type:      'event',
    contextId: 'event',
    timeRange: {
      start: overview.timeRange.start,
      end:   overview.timeRange.end ?? overview.timeRange.start,
    },
    status: overview.status ?? 'draft',
    meta: {
      guestCount: overview.guestCount ?? 0,
    },
    source: {
      type:  'event-booking',
      refId: overview.id,
    },
  };
}

/**
 * @param {{ eventOverviewReader: import('../IEventOverviewReader.js').default, accessControl: object }} deps
 * @param {{ userId: string }} input
 */
export default async function viewBookingOverviewsInSchedule({ eventOverviewReader, accessControl }, { userId }) {
  const allowed = await accessControl.can({ userId, action: 'EVENT_BOOKING.VIEW_SCHEDULE' });
  if (!allowed) throw new AccessDeniedError('EVENT_BOOKING.VIEW_SCHEDULE', userId);

  const overviews = await eventOverviewReader.getAll();
  return overviews
    .sort(compareByStartTime)
    .map(overviewToScheduleEntry)
    .filter(Boolean);
}
