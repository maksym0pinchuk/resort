export const EVENT_BOOKING_EVENTS = Object.freeze({
  START_BOOKING:      'START_BOOKING',
  SLOT_SELECTED:      'SLOT_SELECTED',
  CUSTOMER_UPDATED:   'CUSTOMER_UPDATED',
  EVENT_UPDATED:      'EVENT_UPDATED',
  ACTIVE_SEGMENT_SET: 'ACTIVE_SEGMENT_SET',
  SEGMENT_ADDED:      'SEGMENT_ADDED',
  SEGMENT_UPDATED:    'SEGMENT_UPDATED',
  SEGMENT_REMOVED:    'SEGMENT_REMOVED',
  LOCATION_ADDED:     'LOCATION_ADDED',
  LOCATION_UPDATED:   'LOCATION_UPDATED',
  LOCATION_REMOVED:   'LOCATION_REMOVED',
  PRODUCT_ADDED:      'PRODUCT_ADDED',
  PRODUCT_UPDATED:    'PRODUCT_UPDATED',
  PRODUCT_REMOVED:    'PRODUCT_REMOVED',
  SERVICE_ADDED:      'SERVICE_ADDED',
  SERVICE_UPDATED:    'SERVICE_UPDATED',
  SERVICE_REMOVED:    'SERVICE_REMOVED',
  SUBMIT_BOOKING:     'SUBMIT_BOOKING',
});

export const {
  START_BOOKING,
  SLOT_SELECTED,
  CUSTOMER_UPDATED,
  EVENT_UPDATED,
  ACTIVE_SEGMENT_SET,
  SEGMENT_ADDED,
  SEGMENT_UPDATED,
  SEGMENT_REMOVED,
  LOCATION_ADDED,
  LOCATION_UPDATED,
  LOCATION_REMOVED,
  PRODUCT_ADDED,
  PRODUCT_UPDATED,
  PRODUCT_REMOVED,
  SERVICE_ADDED,
  SERVICE_UPDATED,
  SERVICE_REMOVED,
  SUBMIT_BOOKING,
} = EVENT_BOOKING_EVENTS;

export function startBooking(payload = {})   { return { type: START_BOOKING, ...payload }; }
export function selectSlot(selectedSlot)      { return { type: SLOT_SELECTED, selectedSlot }; }
export function updateCustomer(customer)      { return { type: CUSTOMER_UPDATED, customer }; }
export function updateEvent(fields = {})      { return { type: EVENT_UPDATED, fields }; }
export function setActiveSegment(segmentId)   { return { type: ACTIVE_SEGMENT_SET, segmentId }; }
export function addSegment(payload = {})      { return { type: SEGMENT_ADDED, ...payload }; }
export function updateSegment(payload = {})   { return { type: SEGMENT_UPDATED, ...payload }; }
export function removeSegment(segmentId)      { return { type: SEGMENT_REMOVED, segmentId }; }
export function addLocation(payload = {})     { return { type: LOCATION_ADDED, ...payload }; }
export function updateLocation(payload = {})  { return { type: LOCATION_UPDATED, ...payload }; }
export function removeLocation(payload = {})  { return { type: LOCATION_REMOVED, ...payload }; }
export function addProduct(payload = {})      { return { type: PRODUCT_ADDED, ...payload }; }
export function updateProduct(payload = {})   { return { type: PRODUCT_UPDATED, ...payload }; }
export function removeProduct(payload = {})   { return { type: PRODUCT_REMOVED, ...payload }; }
export function addService(payload = {})      { return { type: SERVICE_ADDED, ...payload }; }
export function updateService(payload = {})   { return { type: SERVICE_UPDATED, ...payload }; }
export function removeService(payload = {})   { return { type: SERVICE_REMOVED, ...payload }; }
export function submitBooking(payload = {})   { return { type: SUBMIT_BOOKING, ...payload }; }
