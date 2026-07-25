const AVAILABLE   = 'available';
const OCCUPIED    = 'occupied';
const MAINTENANCE = 'maintenance';
const CLOSED      = 'closed';

const ALL = [AVAILABLE, OCCUPIED, MAINTENANCE, CLOSED];

export default class RoomStatus {
  static AVAILABLE   = AVAILABLE;
  static OCCUPIED    = OCCUPIED;
  static MAINTENANCE = MAINTENANCE;
  static CLOSED      = CLOSED;

  static create(value = AVAILABLE) {
    return new RoomStatus(value);
  }

  #value;

  constructor(value) {
    if (!ALL.includes(value)) {
      throw new Error(`Invalid RoomStatus: "${value}"`);
    }
    this.#value = value;
  }

  occupy() {
    if (this.#value !== AVAILABLE) {
      throw new Error(`Cannot occupy a room with status "${this.#value}"`);
    }
    return new RoomStatus(OCCUPIED);
  }

  vacate() {
    if (this.#value !== OCCUPIED) {
      throw new Error(`Cannot vacate a room with status "${this.#value}"`);
    }
    return new RoomStatus(AVAILABLE);
  }

  putUnderMaintenance() {
    if (this.#value === CLOSED) {
      throw new Error('Cannot put a closed room under maintenance');
    }
    return new RoomStatus(MAINTENANCE);
  }

  close() {
    if (this.#value === CLOSED) {
      throw new Error('Room is already closed');
    }
    return new RoomStatus(CLOSED);
  }

  reopen() {
    if (this.#value !== CLOSED && this.#value !== MAINTENANCE) {
      throw new Error(`Cannot reopen a room with status "${this.#value}"`);
    }
    return new RoomStatus(AVAILABLE);
  }

  get()                { return this.#value; }
  isAvailable()        { return this.#value === AVAILABLE; }
  isOccupied()         { return this.#value === OCCUPIED; }
  isUnderMaintenance() { return this.#value === MAINTENANCE; }
  isClosed()           { return this.#value === CLOSED; }
}
