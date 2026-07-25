// Domain events for the Booking aggregate.
// Emitted inside Booking methods; collected via booking.pullEvents().

export class BookingCreated {
  type = 'BOOKING_CREATED';

  constructor({ bookingId, title, status, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.title = title;
    this.status = status;
    this.occurredAt = occurredAt;
  }
}

export class BookingConfirmed {
  type = 'BOOKING_CONFIRMED';

  constructor({ bookingId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.occurredAt = occurredAt;
  }
}

export class BookingCancelled {
  type = 'BOOKING_CANCELLED';

  constructor({ bookingId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.occurredAt = occurredAt;
  }
}

export class BookingDeleted {
  type = 'BOOKING_DELETED';

  constructor({ bookingId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.occurredAt = occurredAt;
  }
}

export class BookingInfoUpdated {
  type = 'BOOKING_INFO_UPDATED';

  constructor({ bookingId, fields, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.fields = fields;
    this.occurredAt = occurredAt;
  }
}

export class BookingSegmentAdded {
  type = 'BOOKING_SEGMENT_ADDED';

  constructor({ bookingId, segmentId, title, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.title = title;
    this.occurredAt = occurredAt;
  }
}

export class BookingSegmentRemoved {
  type = 'BOOKING_SEGMENT_REMOVED';

  constructor({ bookingId, segmentId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.occurredAt = occurredAt;
  }
}

export class BookingSegmentUpdated {
  type = 'BOOKING_SEGMENT_UPDATED';

  constructor({ bookingId, segmentId, fields, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.fields = fields;
    this.occurredAt = occurredAt;
  }
}

export class BookingLocationAssigned {
  type = 'BOOKING_LOCATION_ASSIGNED';

  constructor({ bookingId, segmentId, locationId, roomType, roomSnapshot, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.locationId = locationId;
    this.roomType = roomType;
    this.roomSnapshot = roomSnapshot;
    this.occurredAt = occurredAt;
  }
}

export class BookingLocationRemoved {
  type = 'BOOKING_LOCATION_REMOVED';

  constructor({ bookingId, segmentId, locationId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.locationId = locationId;
    this.occurredAt = occurredAt;
  }
}

export class BookingLocationUpdated {
  type = 'BOOKING_LOCATION_UPDATED';

  constructor({ bookingId, segmentId, locationId, fields, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.locationId = locationId;
    this.fields = fields;
    this.occurredAt = occurredAt;
  }
}

export class BookingServiceAdded {
  type = 'BOOKING_SERVICE_ADDED';

  constructor({ bookingId, segmentId, serviceId, title, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.serviceId = serviceId;
    this.title = title;
    this.occurredAt = occurredAt;
  }
}

export class BookingServiceRemoved {
  type = 'BOOKING_SERVICE_REMOVED';

  constructor({ bookingId, segmentId, serviceId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.serviceId = serviceId;
    this.occurredAt = occurredAt;
  }
}

export class BookingServiceUpdated {
  type = 'BOOKING_SERVICE_UPDATED';

  constructor({ bookingId, segmentId, serviceId, fields, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.serviceId = serviceId;
    this.fields = fields;
    this.occurredAt = occurredAt;
  }
}

export class BookingItemAdded {
  type = 'BOOKING_ITEM_ADDED';

  constructor({ bookingId, segmentId, itemId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.itemId = itemId;
    this.occurredAt = occurredAt;
  }
}

export class BookingItemRemoved {
  type = 'BOOKING_ITEM_REMOVED';

  constructor({ bookingId, segmentId, itemId, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.itemId = itemId;
    this.occurredAt = occurredAt;
  }
}

export class BookingItemUpdated {
  type = 'BOOKING_ITEM_UPDATED';

  constructor({ bookingId, segmentId, itemId, fields, occurredAt = new Date() }) {
    this.bookingId = bookingId;
    this.segmentId = segmentId;
    this.itemId = itemId;
    this.fields = fields;
    this.occurredAt = occurredAt;
  }
}
