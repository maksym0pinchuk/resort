import Booking from '../../../../event/Booking/index.js';

export function toBookingData(booking) {
  if (!booking) return null;
  return typeof booking.toDTO === 'function' ? booking.toDTO() : booking;
}

export function toBookingAggregate(booking) {
  if (!booking) return null;
  return booking instanceof Booking ? booking : Booking.createFromDTO(booking);
}

export function generateId(deps) {
  return deps.eventRepo?.generateId?.() ?? crypto.randomUUID();
}

export async function publishDomainEvents(booking, deps) {
  if (!booking || typeof booking.pullEvents !== 'function') return;
  const events = booking.pullEvents();
  if (!events.length || !deps.eventBus?.publish) return;
  await Promise.all(events.map(e => deps.eventBus.publish(e)));
}

export async function saveBooking(booking, deps) {
  if (!booking?.getId?.()) return booking;
  if (!deps.eventRepo?.save) throw new Error('eventRepo.save is required');
  await deps.eventRepo.save(booking);
  await publishDomainEvents(booking, deps);
  return booking;
}
