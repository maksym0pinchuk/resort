import RoomStatus from './RoomStatus.js';

export default class HotelRoom {
  // ─── Identity ──────────────────────────────────────────────────────────────

  /** @type {string} */
  id;

  // ─── Descriptive properties ────────────────────────────────────────────────

  /** @type {string} */
  title;

  /** @type {string} */
  description;

  /** Room number or label (e.g. "101", "Penthouse"). @type {string} */
  roomNumber;

  /** Maximum number of guests the room can accommodate. @type {number} */
  capacity;

  /** Floor area in square metres. @type {number} */
  floorArea;

  /** Floor (storey) the room is located on. @type {number} */
  floor;

  // ─── State ─────────────────────────────────────────────────────────────────

  /** @type {RoomStatus} */
  #status;

  /** @type {Date} */
  createdAt;

  /** @type {Date} */
  updatedAt;

  // ─── Constructor ───────────────────────────────────────────────────────────

  constructor({
    id,
    title = '',
    description = '',
    roomNumber = '',
    capacity = 0,
    floorArea = 0,
    floor = 1,
    status,
    createdAt,
    updatedAt,
  } = {}) {
    if (!id)           throw new Error('HotelRoom requires id');
    if (!title)        throw new Error('HotelRoom requires title');
    if (!roomNumber)   throw new Error('HotelRoom requires roomNumber');
    if (capacity < 0)  throw new Error('HotelRoom capacity cannot be negative');
    if (floorArea < 0) throw new Error('HotelRoom floorArea cannot be negative');

    this.id          = id;
    this.title       = title;
    this.description = description;
    this.roomNumber  = roomNumber;
    this.capacity    = capacity;
    this.floorArea   = floorArea;
    this.floor       = floor;
    this.#status     = RoomStatus.create(status);
    this.createdAt   = createdAt ? new Date(createdAt) : new Date();
    this.updatedAt   = updatedAt ? new Date(updatedAt) : new Date();
  }

  // ─── Status queries ────────────────────────────────────────────────────────

  get status() { return this.#status; }

  isAvailableFor(guestCount) {
    return this.#status.isAvailable() && guestCount <= this.capacity;
  }

  // ─── State transitions ─────────────────────────────────────────────────────

  occupy() {
    this.#status = this.#status.occupy();
    this.#touch();
    return this;
  }

  vacate() {
    this.#status = this.#status.vacate();
    this.#touch();
    return this;
  }

  putUnderMaintenance() {
    this.#status = this.#status.putUnderMaintenance();
    this.#touch();
    return this;
  }

  close() {
    this.#status = this.#status.close();
    this.#touch();
    return this;
  }

  reopen() {
    this.#status = this.#status.reopen();
    this.#touch();
    return this;
  }

  // ─── Mutations ─────────────────────────────────────────────────────────────

  updateInfo({ title, description, roomNumber, capacity, floorArea, floor } = {}) {
    if (title !== undefined) {
      if (!title) throw new Error('HotelRoom title cannot be empty');
      this.title = title;
    }
    if (description !== undefined) this.description = description;
    if (roomNumber   !== undefined) {
      if (!roomNumber) throw new Error('HotelRoom roomNumber cannot be empty');
      this.roomNumber = roomNumber;
    }
    if (capacity !== undefined) {
      if (capacity <= 0) throw new Error('HotelRoom capacity must be a positive number');
      this.capacity = capacity;
    }
    if (floorArea !== undefined) {
      if (floorArea < 0) throw new Error('HotelRoom floorArea cannot be negative');
      this.floorArea = floorArea;
    }
    if (floor !== undefined) this.floor = floor;
    this.#touch();
    return this;
  }

  // ─── Serialisation ─────────────────────────────────────────────────────────

  toDTO() {
    return {
      id:          this.id,
      title:       this.title,
      description: this.description,
      roomNumber:  this.roomNumber,
      capacity:    this.capacity,
      floorArea:   this.floorArea,
      floor:       this.floor,
      status:      this.#status.get(),
      createdAt:   this.createdAt.toISOString(),
      updatedAt:   this.updatedAt.toISOString(),
    };
  }

  static createFromDTO(dto = {}) {
    return new HotelRoom(dto);
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  #touch() {
    this.updatedAt = new Date();
  }
}
