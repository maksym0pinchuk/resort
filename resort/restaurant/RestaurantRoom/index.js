import RoomStatus from './RoomStatus.js';

export default class RestaurantRoom {
  // ─── Identity ──────────────────────────────────────────────────────────────

  /** @type {string} */
  id;

  // ─── Descriptive properties ────────────────────────────────────────────────

  /** @type {string} */
  title;

  /** @type {string} */
  description;

  /** Maximum number of guests the room can accommodate. @type {number} */
  capacity;

  /** Floor area in square metres. @type {number} */
  floorArea;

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
    capacity = 0,
    floorArea = 0,
    status,
    createdAt,
    updatedAt,
  } = {}) {
    if (!id)          throw new Error('RestaurantRoom requires id');
    if (!title)       throw new Error('RestaurantRoom requires title');
    if (capacity < 0) throw new Error('RestaurantRoom capacity cannot be negative');
    if (floorArea < 0) throw new Error('RestaurantRoom floorArea cannot be negative');

    this.id          = id;
    this.title       = title;
    this.description = description;
    this.capacity    = capacity;
    this.floorArea   = floorArea;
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

  reserve() {
    this.#status = this.#status.reserve();
    this.#touch();
    return this;
  }

  release() {
    this.#status = this.#status.release();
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

  updateInfo({ title, description, capacity, floorArea } = {}) {
    if (title !== undefined) {
      if (!title) throw new Error('RestaurantRoom title cannot be empty');
      this.title = title;
    }
    if (description !== undefined) this.description = description;
    if (capacity    !== undefined) {
      if (capacity <= 0) throw new Error('RestaurantRoom capacity must be a positive number');
      this.capacity = capacity;
    }
    if (floorArea !== undefined) {
      if (floorArea < 0) throw new Error('RestaurantRoom floorArea cannot be negative');
      this.floorArea = floorArea;
    }
    this.#touch();
    return this;
  }

  // ─── Serialisation ─────────────────────────────────────────────────────────

  toDTO() {
    return {
      id:          this.id,
      title:       this.title,
      description: this.description,
      capacity:    this.capacity,
      floorArea:   this.floorArea,
      status:      this.#status.get(),
      createdAt:   this.createdAt.toISOString(),
      updatedAt:   this.updatedAt.toISOString(),
    };
  }

  static createFromDTO(dto = {}) {
    return new RestaurantRoom(dto);
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  #touch() {
    this.updatedAt = new Date();
  }
}
