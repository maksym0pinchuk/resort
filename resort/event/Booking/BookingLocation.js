/**
 * Sub-entity: a physical room booked for a session.
 *
 * roomType distinguishes which context the room comes from ('restaurant'|'hotel').
 * roomSnapshot is the RoomOfferSnapshot produced by the corresponding context's
 * service (RestaurantRoomService / HotelRoomService). It is stored at creation
 * time and never re-fetched automatically — the use case must refresh it explicitly
 * if the room data changes.
 *
 * No direct imports from restaurant/ or hotel/ are allowed here.
 */
export default class BookingLocation {
  constructor({
    id,
    roomType     = null,
    roomSnapshot = null,
    price        = 0,
    notes        = '',
  } = {}) {
    if (!id) throw new Error('BookingLocation requires id');

    this.id           = id;
    this.roomType     = roomType;
    this.roomSnapshot = roomSnapshot ?? null;
    this.price        = Number(price) || 0;
    this.notes        = notes;
  }

  // ─── Snapshot assignment ───────────────────────────────────────────────────

  /**
   * Assigns (or replaces) the room snapshot and type.
   * Called by the aggregate root after fetching the snapshot from the service.
   * @param {{ roomType: string, roomSnapshot: object }} data
   */
  assignRoom({ roomType, roomSnapshot }) {
    if (!roomType)     throw new Error('roomType is required');
    if (!roomSnapshot) throw new Error('roomSnapshot is required');
    this.roomType     = roomType;
    this.roomSnapshot = roomSnapshot;
  }

  // ─── Scalar mutations ──────────────────────────────────────────────────────

  updateFromDTO({ price, notes } = {}) {
    if (price !== undefined) this.price = Number(price) || 0;
    if (notes !== undefined) this.notes = notes;
    return this;
  }

  // ─── Serialisation ─────────────────────────────────────────────────────────

  toDTO() {
    return {
      id:           this.id,
      roomType:     this.roomType,
      roomSnapshot: this.roomSnapshot,
      price:        this.price,
      notes:        this.notes,
    };
  }

  static createFromDTO(dto = {}) {
    return new BookingLocation(dto);
  }
}

