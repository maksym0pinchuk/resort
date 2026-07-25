/**
 * @param {{
 *   eventRepository: import('../../../event/ports/IBookingRepository.js').default,
 *   eventBus:        object,
 *   eventId:         string,
 * }} deps
 */
export default async function deleteBooking({ eventRepository, eventBus, eventId }) {
  if (!eventId) throw new Error('eventId is required');

  const order = await eventRepository.getById(eventId);
  if (!order) throw new Error(`Booking not found: ${eventId}`);

  if (!order.status.isDraft()) {
    throw new Error(`Only draft orders can be deleted. Current status: "${order.status.get()}"`);
  }

  order.markDeleted();
  await eventRepository.delete(order);

  const events = order.pullEvents();
  await Promise.all(events.map(e => eventBus.publish(e)));
}
