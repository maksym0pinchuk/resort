/**
 * Aggregate root: CatalogService.
 *
 * Represents a reusable service template from the catalog.
 * Managers pick an offer when adding a service to an EventSegment.
 *
 * Lives in the event domain — no cross-context dependencies.
 */
export default class CatalogService {
  constructor({
    id        = null,
    title     = '',
    notes     = '',
    createdAt,
    updatedAt,
  } = {}) {
    this.id        = id;
    this.title     = title;
    this.notes     = notes;
    this.createdAt = createdAt ? new Date(createdAt) : new Date();
    this.updatedAt = updatedAt ? new Date(updatedAt) : new Date();
  }

  getId() { return this.id; }

  updateFromDTO({ title, notes } = {}) {
    if (title !== undefined) this.title = title;
    if (notes !== undefined) this.notes = notes;
    this.#touch();
    return this;
  }

  toDTO() {
    return {
      id:        this.id,
      title:     this.title,
      notes:     this.notes,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }

  static createFromDTO(dto = {}) {
    return new CatalogService(dto);
  }

  #touch() { this.updatedAt = new Date(); }
}

