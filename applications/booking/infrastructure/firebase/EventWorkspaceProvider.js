import IEventWorkspaceReader from '../../../../resort/applications/event-booking/IEventWorkspaceReader.js';
import { doc, getDoc, Timestamp } from 'firebase/firestore';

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

function normalizePerson(raw) {
  if (!raw) return { id: null, name: null, phone: null, email: null };
  return { id: raw.id ?? null, name: raw.name ?? null, phone: raw.phone ?? null, email: raw.email ?? null };
}

function normalizeSessionLocations(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(l => ({
    id:    l.id    ?? null,
    name:  l.roomSnapshot?.name ?? null,
    price: Number(l.price) || 0,
  }));
}

function normalizeSessionServices(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(sv => ({
    id:         sv.id         ?? null,
    title:      sv.title      ?? null,
    totalPrice: Number(sv.totalPrice) || 0,
  }));
}

function normalizeSessionProducts(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(p => ({ ...p, _snap: p.catalogSnapshot ?? p.offerSnapshot ?? null }))
    .filter(p => !!p._snap?.id)
    .map(p => ({
      id:         p.id              ?? null,
      name:       p._snap.name     ?? null,
      subtype:    p._snap.subtype  ?? p._snap.type ?? null,
      quantity:   Number(p.quantity)  || 1,
      weight:     Number(p._snap.weight) || 0,
      unitPrice:  Number(p._snap.price)  || 0,
      totalPrice: Number(p.totalPrice)   || 0,
    }));
}

function normalizeSessions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(s => {
    const locations      = normalizeSessionLocations(s.locations);
    const services       = normalizeSessionServices(s.services);
    const products       = normalizeSessionProducts(s.products);
    const locationsTotal = locations.reduce((sum, l) => sum + l.price, 0);
    const servicesTotal  = services.reduce((sum, sv) => sum + sv.totalPrice, 0);
    const productsTotal  = products.reduce((sum, p) => sum + p.totalPrice, 0);
    const productsQty    = products.reduce((sum, p) => sum + p.quantity, 0);
    const productsTotalWeight = products.reduce((sum, p) => sum + p.weight * p.quantity, 0);
    return {
      id:                  s.id    ?? null,
      title:               s.title ?? null,
      guestCount:          Number(s.guestCount) || 0,
      totalPrice:          locationsTotal + servicesTotal + productsTotal,
      timeRange:           normalizeTimeRange(s.timeRange),
      locations,
      services,
      products,
      locationsTotal,
      servicesTotal,
      productsTotal,
      productsQty,
      productsTotalWeight,
    };
  });
}

/**
 * App-specific adapter implementing application port.
 * Reads a single Firestore document and maps it directly to EventWorkspaceDTO —
 * no domain aggregates are constructed.
 */
export default class EventWorkspaceProvider extends IEventWorkspaceReader {
  /** @param {{ db: import('firebase/firestore').Firestore }} */
  constructor({ db }) {
    super();
    this.#db = db;
  }

  #db;

  /**
   * @param {string} id
   * @returns {Promise<import('../../../../resort/applications/event-booking/viewBookingWorkspace/index.js').EventWorkspaceDTO | null>}
   */
  async getById(id) {
    const snap = await getDoc(doc(this.#db, COLLECTION, id));
    if (!snap.exists()) return null;

    const d = snap.data();
    // backward compat: support both 'sessions' (new) and 'segments' (old stored data)
    const sessions   = normalizeSessions(d.sessions ?? d.segments);
    const totalPrice = sessions.reduce((sum, s) => sum + s.totalPrice, 0);
    return {
      id:         snap.id,
      title:      d.title      ?? null,
      notes:      d.notes      ?? null,
      status:     d.status     ?? null,
      guestCount: Number(d.guestCount) || 0,
      totalPrice,
      timeRange:  normalizeTimeRange(d.timeRange),
      customer:   normalizePerson(d.customer),
      manager:    normalizePerson(d.manager),
      createdAt:  toISO(d.createdAt),
      updatedAt:  toISO(d.updatedAt),
      sessions,
    };
  }
}
