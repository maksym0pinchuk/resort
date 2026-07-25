import IEventSegmentWorkspaceReader from '../../../../resort/applications/event-booking/IEventSegmentWorkspaceReader.js';
import { doc, getDoc, getDocs, collection, Timestamp } from 'firebase/firestore';

const COLLECTION = 'eventOrders';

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
  return (start && end) ? { start, end } : null;
}

function normalizeList(raw) {
  return Array.isArray(raw) ? raw : [];
}

/**
 * App-specific adapter implementing application port.
 * Reads a single Firestore document, finds the session by id,
 * and maps it to EventSegmentWorkspaceDTO — no domain aggregates constructed.
 */
export default class EventSegmentWorkspaceProvider extends IEventSegmentWorkspaceReader {
  /** @param {{ db: import('firebase/firestore').Firestore }} */
  constructor({ db }) {
    super();
    this.#db = db;
  }

  #db;

  /**
   * @param {string} eventId
   * @param {string} segmentId
   * @returns {Promise<import('../../../../resort/applications/event-booking/viewBookingSegmentWorkspace/index.js').EventSegmentWorkspaceDTO | null>}
   */
  async getByIds(eventId, segmentId) {
    const snap = await getDoc(doc(this.#db, COLLECTION, eventId));
    if (!snap.exists()) return null;
    return this.#mapSession(snap.id, snap.data(), segmentId);
  }

  /**
   * Scans all orders to find the session by its own ID.
   * Returns the projection including bookingId for back-navigation context.
   *
   * @param {string} segmentId
   * @returns {Promise<import('../../../../resort/applications/event-booking/viewBookingSegmentWorkspace/index.js').EventSegmentWorkspaceDTO | null>}
   */
  async getBySegmentId(segmentId) {
    const snapshot = await getDocs(collection(this.#db, COLLECTION));
    for (const docSnap of snapshot.docs) {
      const d = docSnap.data();
      const sessions = d.sessions ?? d.segments ?? [];
      const session = sessions.find(s => s.id === segmentId);
      if (session) return this.#mapSession(docSnap.id, d, segmentId);
    }
    return null;
  }

  /**
   * @param {string} eventId
   * @param {object} eventData
   * @param {string} segmentId
   * @returns {object | null}
   */
  #mapSession(eventId, eventData, segmentId) {
    const sessions = eventData.sessions ?? eventData.segments ?? [];
    const session = sessions.find(s => s.id === segmentId);
    if (!session) return null;

    const locations = normalizeList(session.locations);
    const services  = normalizeList(session.services);
    const products  = normalizeList(session.products);

    const totalPrice =
      locations.reduce((s, l) => s + (Number(l.price)      || 0), 0) +
      services .reduce((s, l) => s + (Number(l.totalPrice) || 0), 0) +
      products .reduce((s, l) => s + (Number(l.totalPrice) || 0), 0);

    return {
      id:         session.id         ?? null,
      eventId,
      title:      session.title      ?? null,
      notes:      session.notes      ?? null,
      guestCount: Number(session.guestCount) || 0,
      totalPrice,
      timeRange:  normalizeTimeRange(session.timeRange),
      locations,
      services,
      products,
      permissions: {
        canEdit: eventData.status !== 'cancelled',
      },
    };
  }
}
