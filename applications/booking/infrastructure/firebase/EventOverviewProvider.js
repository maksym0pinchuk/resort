import IEventOverviewReader from '../../../../resort/applications/event-booking/IEventOverviewReader.js';
import { collection, getDocs, Timestamp } from 'firebase/firestore';

function toISO(v) {
  if (!v) return null;
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (v instanceof Date)      return v.toISOString();
  return String(v);
}

function normalizeTimeRange(raw) {
  if (!raw) return null;
  const start = toISO(raw.start);
  const end   = toISO(raw.end);
  if (!start || !end) return null;
  return { start, end };
}

/**
 * Computes the event-level time range by aggregating segment time ranges.
 * Returns the earliest start and latest end across all segments, or null
 * if no segments have a valid time range.
 *
 * @param {Array<{ timeRange?: any }>} segments
 * @returns {{ start: string, end: string } | null}
 */
function computeEventTimeRange(segments) {
  const ranges = segments.map(s => normalizeTimeRange(s.timeRange)).filter(Boolean);
  if (!ranges.length) return null;

  const start = ranges.reduce(
    (min, r) => new Date(r.start) < new Date(min) ? r.start : min,
    ranges[0].start,
  );
  const end = ranges.reduce(
    (max, r) => new Date(r.end) > new Date(max) ? r.end : max,
    ranges[0].end,
  );
  return { start, end };
}

/**
 * App-specific adapter implementing application port.
 * Reads raw Firestore documents and maps them directly to EventOverviewDTO —
 * no domain aggregates are constructed.
 */
export default class EventOverviewProvider extends IEventOverviewReader {
  /** @param {{ db: import('firebase/firestore').Firestore }} */
  constructor({ db }) {
    super();
    this.#db = db;
  }

  #db;

  /**
   * @returns {Promise<import('../../../../resort/applications/event-booking/viewBookingOverviewsInSchedule/index.js').EventOverviewDTO[]>}
   */
  async getAll() {
    const snapshot = await getDocs(collection(this.#db, 'eventOrders'));

    return snapshot.docs.map(d => {
      const data = d.data();
      return {
        id:         d.id,
        title:      data.title               ?? null,
        status:     data.status              ?? null,
        guestCount: Number(data.guestCount)  || 0,
        timeRange:  computeEventTimeRange(data.segments ?? []),
        totalPrice: Number(data.totalPrice)  || 0,
        customer:   data.customer            ?? null,
      };
    });
  }
}
