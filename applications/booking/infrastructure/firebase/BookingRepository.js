import IBookingRepository from '../../../../resort/event/ports/IBookingRepository.js';
import Booking            from '../../../../resort/event/Booking/index.js';
import {
  collection, doc, onSnapshot,
  setDoc, deleteDoc, getDoc, getDocs,
  query, where,
} from 'firebase/firestore';

const COLLECTION = 'eventOrders';

/**
 * App-specific adapter implementing application port.
 * Handles the Booking aggregate only.
 */
export default class BookingRepository extends IBookingRepository {
  /** @param {{ db: import('firebase/firestore').Firestore }} */
  constructor({ db }) {
    super();
    this.#db    = db;
    this.#cache = new Map();
  }

  #db;
  #cache;

  generateId() {
    return crypto.randomUUID();
  }

  async getById(id) {
    const cached = this.#cache.get(id);
    if (cached) return cached;
    const snap = await getDoc(doc(this.#db, COLLECTION, id));
    if (!snap.exists()) return null;
    const booking = new Booking({ id: snap.id, ...snap.data() });
    this.#cache.set(id, booking);
    return booking;
  }

  async getAll() {
    const snapshot = await getDocs(collection(this.#db, COLLECTION));
    return snapshot.docs.map(d => {
      const booking = new Booking({ id: d.id, ...d.data() });
      this.#cache.set(booking.getId(), booking);
      return booking;
    });
  }

  async save(booking) {
    await setDoc(doc(this.#db, COLLECTION, booking.getId()), booking.toDTO());
    this.#cache.delete(booking.getId());
  }

  async delete(booking) {
    await deleteDoc(doc(this.#db, COLLECTION, booking.getId()));
    this.#cache.delete(booking.getId());
  }

  async getByTimeRange({ start, end }) {
    const startISO = start instanceof Date ? start.toISOString() : start;
    const endISO   = end   instanceof Date ? end.toISOString()   : end;
    const q = query(
      collection(this.#db, COLLECTION),
      where('timeRange.start', '<',  endISO),
      where('timeRange.end',   '>',  startISO),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => new Booking({ id: d.id, ...d.data() }));
  }

  async getByManager(managerId) {
    const q = query(
      collection(this.#db, COLLECTION),
      where('manager.id', '==', managerId),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => new Booking({ id: d.id, ...d.data() }));
  }

  subscribeToAll(onChange) {
    return onSnapshot(collection(this.#db, COLLECTION), snapshot => {
      const bookings = snapshot.docs.map(d => new Booking({ id: d.id, ...d.data() }));
      bookings.forEach(booking => this.#cache.set(booking.getId(), booking));
      onChange?.(bookings);
    });
  }

  subscribeToOne(id, onChange) {
    return onSnapshot(doc(this.#db, COLLECTION, id), snap => {
      if (!snap.exists()) { onChange?.(null); return; }
      const booking = new Booking({ id: snap.id, ...snap.data() });
      this.#cache.set(booking.getId(), booking);
      onChange?.(booking);
    });
  }

  async getContextByLocationId(locationId) {
    const snapshot = await getDocs(collection(this.#db, COLLECTION));
    for (const docSnap of snapshot.docs) {
      const d = docSnap.data();
      for (const session of (d.sessions ?? d.segments ?? [])) {
        const found = (session.locations ?? []).find(l => l.id === locationId);
        if (found) {
          const booking = new Booking({ id: docSnap.id, ...d });
          return { order: booking, bookingId: docSnap.id, sessionId: session.id };
        }
      }
    }
    return null;
  }

  async getContextByServiceId(serviceId) {
    const snapshot = await getDocs(collection(this.#db, COLLECTION));
    for (const docSnap of snapshot.docs) {
      const d = docSnap.data();
      for (const session of (d.sessions ?? d.segments ?? [])) {
        const found = (session.services ?? []).find(s => s.id === serviceId);
        if (found) {
          const booking = new Booking({ id: docSnap.id, ...d });
          return { order: booking, bookingId: docSnap.id, sessionId: session.id };
        }
      }
    }
    return null;
  }

  async getContextByItemId(itemId) {
    const snapshot = await getDocs(collection(this.#db, COLLECTION));
    for (const docSnap of snapshot.docs) {
      const d = docSnap.data();
      for (const session of (d.sessions ?? d.segments ?? [])) {
        const found = (session.products ?? []).find(p => p.id === itemId);
        if (found) {
          const booking = new Booking({ id: docSnap.id, ...d });
          return { order: booking, bookingId: docSnap.id, sessionId: session.id };
        }
      }
    }
    return null;
  }

  async getContextBySessionId(sessionId) {
    const snapshot = await getDocs(collection(this.#db, COLLECTION));
    for (const docSnap of snapshot.docs) {
      const d = docSnap.data();
      const session = (d.sessions ?? d.segments ?? []).find(s => s.id === sessionId);
      if (session) {
        const booking = new Booking({ id: docSnap.id, ...d });
        return { order: booking, bookingId: docSnap.id, sessionId };
      }
    }
    return null;
  }
}

