import PersonInfo from './PersonInfo.js';
import BookingStatus from './BookingStatus.js';
import BookingSegment from './BookingSegment.js';
import {
  BookingCreated,
  BookingConfirmed,
  BookingCancelled,
  BookingDeleted,
  BookingInfoUpdated,
  BookingSegmentAdded,
  BookingSegmentRemoved,
  BookingSegmentUpdated,
  BookingLocationAssigned,
  BookingLocationRemoved,
  BookingLocationUpdated,
  BookingServiceAdded,
  BookingServiceRemoved,
  BookingServiceUpdated,
  BookingItemAdded,
  BookingItemRemoved,
  BookingItemUpdated,
} from './events.js';

/**
 * Aggregate root: Booking.
 *
 * Owns the full session tree. All mutations to sessions and their sub-entities
 * must go through methods on this class — use cases never touch the internal
 * #sessions array directly.
 *
 * Cross-context room data (restaurant, hotel) arrives as RoomOfferSnapshot DTOs
 * and is stored inside BookingLocation.roomSnapshot. No domain types from
 * restaurant/ or hotel/ are imported here.
 */
export default class Booking {
  constructor({
    id         = null,
    title      = '',
    notes      = '',
    customer   = {},
    guestCount = 0,
    totalPrice = 0,
    status,
    sessions,
    segments,  // backward compat key
    createdAt,
    updatedAt,
  } = {}) {
    this.id         = id;
    this.title      = title;
    this.notes      = notes;
    this.customer   = customer instanceof PersonInfo ? customer : new PersonInfo(customer);
    this.guestCount = Number(guestCount) || 0;
    this.totalPrice = Number(totalPrice) || 0;
    this.status     = BookingStatus.create(
      typeof status === 'string' ? status : (status?.get?.() ?? BookingStatus.DRAFT)
    );
    const sessionData = sessions ?? segments ?? [];
    this.#sessions  = sessionData.map(s => BookingSegment.createFromDTO(s));
    this.createdAt  = createdAt ? new Date(createdAt) : new Date();
    this.updatedAt  = updatedAt ? new Date(updatedAt) : new Date();
  }

  /** @type {BookingSegment[]} */
  #sessions;

  /** @type {object[]} */
  #events = [];

  getId() { return this.id; }

  /**
   * Returns all domain events recorded since the last pull and clears the buffer.
   * Use cases call this after saving the aggregate, then publish via IEventBus.
   * @returns {object[]}
   */
  pullEvents() {
    const events = this.#events.slice();
    this.#events = [];
    return events;
  }

  // ─── Factory ───────────────────────────────────────────────────────────────

  /**
   * Creates a brand-new Booking and records BookingCreated.
   * Use for creation flows only — reconstruction from persistence uses createFromDTO.
   */
  static create(data) {
    const booking = new Booking(data);
    booking.#emit(new BookingCreated({ bookingId: booking.id, title: booking.title, status: booking.status.get() }));
    return booking;
  }

  // ─── Lifecycle ─────────────────────────────────────────────────────────────

  confirm() {
    this.status = this.status.confirm();
    this.#touch();
    this.#emit(new BookingConfirmed({ bookingId: this.id }));
  }

  cancel() {
    this.status = this.status.cancel();
    this.#touch();
    this.#emit(new BookingCancelled({ bookingId: this.id }));
  }

  /**
   * Records BookingDeleted without mutating state.
   * Call before eventRepository.delete() so the use case can pullEvents() afterwards.
   */
  markDeleted() {
    this.#emit(new BookingDeleted({ bookingId: this.id }));
  }

  // ─── Scalar mutation ───────────────────────────────────────────────────────

  updateInfo({ title, notes, customer, guestCount, totalPrice } = {}) {
    const fields = {};
    if (title      !== undefined) { this.title      = title;                        fields.title      = title; }
    if (notes      !== undefined) { this.notes      = notes;                        fields.notes      = notes; }
    if (customer   !== undefined) { this.customer   = new PersonInfo(customer);     fields.customer   = customer; }
    if (guestCount !== undefined) { this.guestCount = Number(guestCount) || 0;      fields.guestCount = guestCount; }
    if (totalPrice !== undefined) { this.totalPrice = Number(totalPrice) || 0;      fields.totalPrice = totalPrice; }
    this.#touch();
    this.#emit(new BookingInfoUpdated({ bookingId: this.id, fields }));
    return this;
  }

  // ─── Session mutations ─────────────────────────────────────────────────────

  addSession(id, data = {}) {
    const segment = BookingSegment.createFromDTO({
      id,
      title: data.title ?? '',
      notes: data.notes ?? '',
      timeRange:  data.timeRange ?? null,
      guestCount: data.guestCount ?? this.guestCount,
      totalPrice: 0,
      locations: [], services: [], products: [],
    });
    this.#sessions.push(segment);
    this.#touch();
    this.#emit(new BookingSegmentAdded({ bookingId: this.id, segmentId: id, title: data.title ?? '' }));
    return segment;
  }

  removeSession(segmentId) {
    const before = this.#sessions.length;
    this.#sessions = this.#sessions.filter(segment => segment.id !== segmentId);
    if (this.#sessions.length === before) throw new Error(`BookingSegment not found: ${segmentId}`);
    this.#touch();
    this.#emit(new BookingSegmentRemoved({ bookingId: this.id, segmentId }));
  }

  updateSession(segmentId, fields) {
    this.#requireSession(segmentId).updateFromDTO(fields);
    this.#touch();
    this.#emit(new BookingSegmentUpdated({ bookingId: this.id, segmentId, fields }));
  }

  // ─── Location mutations ────────────────────────────────────────────────────

  /**
   * Adds an empty location to a session and returns it.
   * The use case must then call assignSessionLocationRoom() with the snapshot.
   */
  addSessionLocation(segmentId, locationId) {
    const segment = this.#requireSession(segmentId);
    const loc = segment.addLocation(locationId);
    this.#touch();
    return loc;
  }

  /**
   * Stores the RoomOfferSnapshot on an existing location.
   * Called by the use case after receiving the snapshot from the room service.
   * Emits BookingLocationAssigned — the meaningful "room booked" business event.
   *
   * @param {string} segmentId
   * @param {string} locationId
   * @param {{ roomType: string, roomSnapshot: object }} data
   */
  assignSessionLocationRoom(segmentId, locationId, { roomType, roomSnapshot }) {
    this.#requireSession(segmentId).assignLocationRoom(locationId, { roomType, roomSnapshot });
    this.#touch();
    this.#emit(new BookingLocationAssigned({ bookingId: this.id, segmentId, locationId, roomType, roomSnapshot }));
  }

  removeSessionLocation(segmentId, locationId) {
    this.#requireSession(segmentId).removeLocation(locationId);
    this.#touch();
    this.#emit(new BookingLocationRemoved({ bookingId: this.id, segmentId, locationId }));
  }

  updateSessionLocation(segmentId, locationId, fields) {
    this.#requireSession(segmentId).updateLocation(locationId, fields);
    this.#touch();
    this.#emit(new BookingLocationUpdated({ bookingId: this.id, segmentId, locationId, fields }));
  }

  // ─── Service mutations ─────────────────────────────────────────────────────

  addSessionService(segmentId, serviceId, data = {}) {
    const segment = this.#requireSession(segmentId);
    const svc = segment.addService(serviceId, data);
    this.#touch();
    this.#emit(new BookingServiceAdded({ bookingId: this.id, segmentId, serviceId, title: data.title ?? '' }));
    return svc;
  }

  removeSessionService(segmentId, serviceId) {
    this.#requireSession(segmentId).removeService(serviceId);
    this.#touch();
    this.#emit(new BookingServiceRemoved({ bookingId: this.id, segmentId, serviceId }));
  }

  updateSessionService(segmentId, serviceId, fields) {
    this.#requireSession(segmentId).updateService(serviceId, fields);
    this.#touch();
    this.#emit(new BookingServiceUpdated({ bookingId: this.id, segmentId, serviceId, fields }));
  }

  // ─── Item mutations ────────────────────────────────────────────────────────

  addSessionItem(segmentId, itemId, data = {}) {
    const segment = this.#requireSession(segmentId);
    const item = segment.addItem(itemId, data);
    this.#touch();
    this.#emit(new BookingItemAdded({ bookingId: this.id, segmentId, itemId }));
    return item;
  }

  removeSessionItem(segmentId, itemId) {
    this.#requireSession(segmentId).removeItem(itemId);
    this.#touch();
    this.#emit(new BookingItemRemoved({ bookingId: this.id, segmentId, itemId }));
  }

  updateSessionItem(segmentId, itemId, fields) {
    this.#requireSession(segmentId).updateItem(itemId, fields);
    this.#touch();
    this.#emit(new BookingItemUpdated({ bookingId: this.id, segmentId, itemId, fields }));
  }

  getSessionItemDTO(segmentId, itemId) {
    return this.#requireSession(segmentId).getItemDTO(itemId);
  }

  // ─── Queries ───────────────────────────────────────────────────────────────

  getSessionDTO(segmentId) {
    return this.#requireSession(segmentId).toDTO();
  }

  getSessionDTOs() {
    return this.#sessions.map(s => s.toDTO());
  }

  // ─── Serialisation ─────────────────────────────────────────────────────────

  toDTO() {
    return {
      id:         this.id,
      title:      this.title,
      notes:      this.notes,
      customer:   { id: this.customer.id, name: this.customer.name, phone: this.customer.phone, email: this.customer.email },
      guestCount: this.guestCount,
      totalPrice: this.totalPrice,
      status:     this.status.get(),
      sessions:   this.#sessions.map(s => s.toDTO()),
      createdAt:  this.createdAt.toISOString(),
      updatedAt:  this.updatedAt.toISOString(),
    };
  }

  static createFromDTO(dto = {}) {
    return new Booking(dto);
  }

  // ─── Private ───────────────────────────────────────────────────────────────

  #touch() { this.updatedAt = new Date(); }

  #emit(event) { this.#events.push(event); }

  #requireSession(segmentId) {
    const segment = this.#sessions.find(candidate => candidate.id === segmentId);
    if (!segment) throw new Error(`BookingSegment not found: ${segmentId}`);
    return segment;
  }
}


