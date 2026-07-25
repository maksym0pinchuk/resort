import DateRange from '../../../value-objects/time/DateRange.js';
import BookingLocation from './BookingLocation.js';
import BookingService  from './BookingService.js';
import BookingItem     from './BookingItem.js';

/**
 * Child entity of Booking.
 * Owns three collections: locations, services, products.
 * All mutations are performed via explicit methods — no direct array access.
 */
export default class BookingSegment {
  constructor({
    id,
    title      = '',
    notes      = '',
    timeRange  = null,
    guestCount = 0,
    totalPrice = 0,
    locations  = [],
    services   = [],
    products   = [],
  } = {}) {
    if (!id) throw new Error('BookingSegment requires id');

    this.id         = id;
    this.title      = title;
    this.notes      = notes;
    this.timeRange  = timeRange ? new DateRange(timeRange.start, timeRange.end) : null;
    this.guestCount = Number(guestCount) || 0;
    this.totalPrice = Number(totalPrice) || 0;
    this.#locations = locations.map(o => BookingLocation.createFromDTO(o));
    this.#services  = services.map(o => BookingService.createFromDTO(o));
    this.#items     = products.map(o => BookingItem.createFromDTO(o));
  }

  /** @type {BookingLocation[]} */
  #locations;

  /** @type {BookingService[]} */
  #services;

  /** @type {BookingItem[]} */
  #items;

  // ─── Scalar mutation ───────────────────────────────────────────────────────

  updateFromDTO({ title, notes, timeRange, guestCount, totalPrice } = {}) {
    if (title      !== undefined) this.title      = title;
    if (notes      !== undefined) this.notes      = notes;
    if (timeRange  !== undefined) this.timeRange  = new DateRange(timeRange.start, timeRange.end);
    if (guestCount !== undefined) this.guestCount = Number(guestCount) || 0;
    if (totalPrice !== undefined) this.totalPrice = Number(totalPrice) || 0;
    return this;
  }

  // ─── Location sub-entities ─────────────────────────────────────────────────

  /**
   * Adds an empty location placeholder. Room snapshot is assigned separately
   * via assignLocationRoom() once the use case receives it from the service.
   */
  addLocation(id) {
    const loc = BookingLocation.createFromDTO({ id });
    this.#locations.push(loc);
    return loc;
  }

  /**
   * Assigns a RoomOfferSnapshot (from restaurant/ or hotel/ service) to a
   * location that already exists in this session.
   * @param {string} locationId
   * @param {{ roomType: string, roomSnapshot: object }} data
   */
  assignLocationRoom(locationId, { roomType, roomSnapshot }) {
    const loc = this.#requireLocation(locationId);
    loc.assignRoom({ roomType, roomSnapshot });
  }

  removeLocation(locationId) {
    const before = this.#locations.length;
    this.#locations = this.#locations.filter(o => o.id !== locationId);
    if (this.#locations.length === before) throw new Error(`BookingLocation not found: ${locationId}`);
  }

  updateLocation(locationId, fields) {
    this.#requireLocation(locationId).updateFromDTO(fields);
  }

  // ─── Service sub-entities ──────────────────────────────────────────────────

  addService(id, data = {}) {
    const svc = BookingService.createFromDTO({ id, ...data });
    this.#services.push(svc);
    return svc;
  }

  removeService(serviceId) {
    const before = this.#services.length;
    this.#services = this.#services.filter(o => o.id !== serviceId);
    if (this.#services.length === before) throw new Error(`BookingService not found: ${serviceId}`);
  }

  updateService(serviceId, fields) {
    this.#requireService(serviceId).updateFromDTO(fields);
  }

  // ─── Item sub-entities ────────────────────────────────────────────────────

  addItem(id, data = {}) {
    const item = BookingItem.createFromDTO({ id, ...data });
    this.#items.push(item);
    return item;
  }

  removeItem(itemId) {
    const before = this.#items.length;
    this.#items = this.#items.filter(o => o.id !== itemId);
    if (this.#items.length === before) throw new Error(`BookingItem not found: ${itemId}`);
  }

  updateItem(itemId, fields) {
    this.#requireItem(itemId).updateFromDTO(fields);
  }

  // ─── Queries ───────────────────────────────────────────────────────────────

  getLocationDTO(locationId) { return this.#requireLocation(locationId).toDTO(); }
  getServiceDTO(serviceId)   { return this.#requireService(serviceId).toDTO(); }
  getItemDTO(itemId)         { return this.#requireItem(itemId).toDTO(); }

  // ─── Serialisation ─────────────────────────────────────────────────────────

  toDTO() {
    return {
      id:         this.id,
      title:      this.title,
      notes:      this.notes,
      timeRange:  this.timeRange ? this.timeRange.toJSON() : null,
      guestCount: this.guestCount,
      totalPrice: this.totalPrice,
      locations:  this.#locations.map(o => o.toDTO()),
      services:   this.#services.map(o => o.toDTO()),
      products:   this.#items.map(o => o.toDTO()),
    };
  }

  static createFromDTO(dto = {}) {
    return new BookingSegment(dto);
  }

  // ─── Private guards ────────────────────────────────────────────────────────

  #requireLocation(id) {
    const loc = this.#locations.find(o => o.id === id);
    if (!loc) throw new Error(`BookingLocation not found: ${id}`);
    return loc;
  }

  #requireService(id) {
    const svc = this.#services.find(o => o.id === id);
    if (!svc) throw new Error(`BookingService not found: ${id}`);
    return svc;
  }

  #requireItem(id) {
    const item = this.#items.find(o => o.id === id);
    if (!item) throw new Error(`BookingItem not found: ${id}`);
    return item;
  }
}

