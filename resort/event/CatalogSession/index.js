/**
 * Aggregate root: CatalogSession.
 *
 * Represents a reusable session template from the catalog.
 * Managers pick an offer when creating an BookingSegment to pre-fill
 * its title and guestCount.
 *
 * Lives in the event domain — no cross-context dependencies.
 */
export default class CatalogSession {
  constructor({
    id         = null,
    title      = '',
    notes      = '',
    guestCount = 0,
    createdAt,
    updatedAt,
  } = {}) {
    this.id         = id;
    this.title      = title;
    this.notes      = notes;
    this.guestCount = Number(guestCount) || 0;
    this.createdAt  = createdAt ? new Date(createdAt) : new Date();
    this.updatedAt  = updatedAt ? new Date(updatedAt) : new Date();
  }

  getId() { return this.id; }

  updateFromDTO({ title, notes, guestCount } = {}) {
    if (title      !== undefined) this.title      = title;
    if (notes      !== undefined) this.notes      = notes;
    if (guestCount !== undefined) this.guestCount = Number(guestCount) || 0;
    this.#touch();
    return this;
  }

  toDTO() {
    return {
      id:         this.id,
      title:      this.title,
      notes:      this.notes,
      guestCount: this.guestCount,
      createdAt:  this.createdAt.toISOString(),
      updatedAt:  this.updatedAt.toISOString(),
    };
  }

  static createFromDTO(dto = {}) {
    return new CatalogSession(dto);
  }

  #touch() { this.updatedAt = new Date(); }
}

