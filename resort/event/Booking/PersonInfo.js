export default class PersonInfo {
  constructor({ id = null, name = '', phone = '', email = '' } = {}) {
    this.id = id;
    this.name = String(name ?? '').trim();
    this.phone = String(phone ?? '').trim();
    this.email = String(email ?? '').trim();
    Object.freeze(this);
  }

  equals(other) {
    return (
      other instanceof PersonInfo &&
      this.id === other.id &&
      this.name === other.name &&
      this.phone === other.phone &&
      this.email === other.email
    );
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      phone: this.phone,
      email: this.email
    };
  }
}
