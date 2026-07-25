/**
 * Sub-entity: a service booked for a session (catering, music, decoration, etc.).
 */
export default class BookingService {
  constructor({
    id,
    title      = '',
    notes      = '',
    totalPrice = 0,
  } = {}) {
    if (!id) throw new Error('BookingService requires id');

    this.id         = id;
    this.title      = title;
    this.notes      = notes;
    this.totalPrice = Number(totalPrice) || 0;
  }

  updateFromDTO({ title, notes, totalPrice } = {}) {
    if (title      !== undefined) this.title      = title;
    if (notes      !== undefined) this.notes      = notes;
    if (totalPrice !== undefined) this.totalPrice = Number(totalPrice) || 0;
    return this;
  }

  toDTO() {
    return {
      id:         this.id,
      title:      this.title,
      notes:      this.notes,
      totalPrice: this.totalPrice,
    };
  }

  static createFromDTO(dto = {}) {
    return new BookingService(dto);
  }
}

