import MonetaryAmount from '../../../value-objects/money/MonetaryAmount.js';

export default class RestaurantProduct {
  /**
   * @param {{
   *   id:           string,
   *   name:         string,
   *   description?: string,
   *   price:        number,
   *   currency?:    string,
   *   subtype:      'dish' | 'drink',
   *   category?:    string,  // @deprecated — backward compat; 'food' normalizes to 'dish'
   *   attributes?:  Record<string, any>,
   *   isAvailable?: boolean,
   * }} params
   */
  constructor({
    id,
    name,
    description,
    price,
    currency = 'UAH',

    subtype,         // 'dish' | 'drink' — required; drives attribute schema
    category,        // @deprecated

    attributes = {},

    isAvailable = true
  }) {
    // Normalize: 'food' (old value) → 'dish'; prefer explicit subtype over legacy category
    const resolvedSubtype = subtype ?? (category === 'food' ? 'dish' : category) ?? null;
    if (!resolvedSubtype) {
      throw new Error(`RestaurantProduct: subtype is required (got: ${JSON.stringify({ subtype, category })})`);
    }

    this.id          = id;
    this.name        = name;
    this.description = description;
    this.price       = new MonetaryAmount(price, currency);
    this.subtype     = resolvedSubtype;
    this.attributes  = attributes;
    this.isAvailable = isAvailable;
  }

  isActive() {
    return this.isAvailable;
  }

  toSnapshot() {
    return {
      productId: this.id,
      name:      this.name,
      price:     this.price.toDTO(),
    };
  }

  toDTO() {
    return {
      id:          this.id,
      name:        this.name,
      description: this.description ?? '',
      price:       this.price.value,
      currency:    this.price.currency.toString(),
      subtype:     this.subtype     ?? null,
      attributes:  this.attributes  ?? {},
      isAvailable: this.isAvailable ?? true,
    };
  }

  static createNew({ id, name, description, price, currency, subtype, category, attributes, isAvailable }) {
    return new RestaurantProduct({ id, name, description, price, currency, subtype, category, attributes, isAvailable });
  }
}
