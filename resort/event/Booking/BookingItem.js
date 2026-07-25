/**
 * Sub-entity: a catalog selection stored inside a booking segment.
 *
 * catalogSnapshot is a free-form DTO captured at booking time from an external catalog.
 * contextId identifies which bounded context provided the catalog entry.
 * totalPrice is stored explicitly so it survives later catalog price changes.
 */
export default class BookingItem {
  constructor({
    id,
    contextId       = null,
    catalogSnapshot = null,
    offerSnapshot   = null,
    quantity        = 1,
    totalPrice      = 0,
    notes           = '',
  } = {}) {
    if (!id) throw new Error('BookingItem requires id');

    this.id            = id;
    this.contextId     = contextId;
    this.catalogSnapshot = catalogSnapshot ?? offerSnapshot ?? null;
    this.quantity      = Number(quantity) || 1;
    this.totalPrice    = Number(totalPrice) || 0;
    this.notes         = notes;
  }

  increaseQuantity() {
    this.quantity += 1;
    return this;
  }

  decreaseQuantity(min = 1) {
    if (this.quantity > min) this.quantity -= 1;
    return this;
  }

  updateFromDTO({ contextId, catalogSnapshot, offerSnapshot, quantity, totalPrice, notes } = {}) {
    if (contextId     !== undefined) this.contextId     = contextId;
    if (catalogSnapshot !== undefined) this.catalogSnapshot = catalogSnapshot;
    if (offerSnapshot !== undefined) this.catalogSnapshot = offerSnapshot;
    if (quantity      !== undefined) this.quantity      = Number(quantity) || 1;
    if (totalPrice    !== undefined) this.totalPrice    = Number(totalPrice) || 0;
    if (notes         !== undefined) this.notes         = notes;
    return this;
  }

  toDTO() {
    return {
      id:            this.id,
      contextId:     this.contextId,
      catalogSnapshot: this.catalogSnapshot,
      quantity:      this.quantity,
      totalPrice:    this.totalPrice,
      notes:         this.notes,
    };
  }

  static createFromDTO(dto = {}) {
    return new BookingItem(dto);
  }
}

