const DRAFT     = 'draft';
const CONFIRMED = 'confirmed';
const CANCELLED = 'cancelled';

export default class BookingStatus {
  static DRAFT     = DRAFT;
  static CONFIRMED = CONFIRMED;
  static CANCELLED = CANCELLED;

  static create(value = DRAFT) {
    return new BookingStatus(value);
  }

  #value;

  constructor(value) {
    if (![DRAFT, CONFIRMED, CANCELLED].includes(value)) {
      throw new Error(`Invalid BookingStatus: "${value}"`);
    }
    this.#value = value;
  }

  // ─── Transitions ──────────────────────────────────────────────────────────────

  confirm() {
    if (this.#value !== DRAFT) throw new Error(`Cannot confirm a booking in status "${this.#value}"`);
    return new BookingStatus(CONFIRMED);
  }

  cancel() {
    if (this.#value === CANCELLED) throw new Error('Booking is already cancelled');
    return new BookingStatus(CANCELLED);
  }

  // ─── Queries ──────────────────────────────────────────────────────────────────

  get()         { return this.#value; }
  isDraft()     { return this.#value === DRAFT; }
  isConfirmed() { return this.#value === CONFIRMED; }
  isCancelled() { return this.#value === CANCELLED; }
  toString()    { return this.#value; }
}

