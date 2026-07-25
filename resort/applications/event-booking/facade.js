import {
  addLocation,
  addProduct,
  addSegment,
  addService,
  removeLocation,
  removeProduct,
  removeSegment,
  removeService,
  setActiveSegment,
  selectSlot,
  startBooking,
  submitBooking,
  updateEvent,
  updateCustomer,
  updateLocation,
  updateProduct,
  updateSegment,
  updateService,
} from './events.js';
import {
  getActiveSegment,
  getEventView,
  getLocationView,
  getProductWorkspaceView,
  getSegmentByType,
  getSegmentView,
  getSegments,
  getServiceView,
} from './context/EventBookingContext.js';
import { createEventBookingSession } from './session.js';

export function createEventBookingFacade(options = {}) {
  const session = createEventBookingSession(options);
  const deps = options.deps ?? {};

  function getSnapshot() {
    return session.getSnapshot();
  }

  return {
    startBooking(input = {}) {
      return session.dispatch(startBooking(input));
    },
    selectSlot(selectedSlotInput) {
      return session.dispatch(selectSlot(selectedSlotInput));
    },
    updateCustomer(customerInput) {
      return session.dispatch(updateCustomer(customerInput));
    },
    updateEvent(fields = {}) {
      return session.dispatch(updateEvent(fields));
    },
    setActiveSegment(segmentId) {
      return session.dispatch(setActiveSegment(segmentId));
    },
    addSegment(input = {}) {
      return session.dispatch(addSegment(input));
    },
    updateSegment(segmentId, fields = {}) {
      return session.dispatch(updateSegment({ segmentId, fields }));
    },
    removeSegment(segmentId) {
      return session.dispatch(removeSegment(segmentId));
    },
    addLocation(input = {}) {
      return session.dispatch(addLocation(input));
    },
    updateLocation(segmentId, locationId, fields = {}) {
      return session.dispatch(updateLocation({ segmentId, locationId, fields }));
    },
    removeLocation(segmentId, locationId) {
      return session.dispatch(removeLocation({ segmentId, locationId }));
    },
    addProduct(input = {}) {
      return session.dispatch(addProduct(input));
    },
    updateProduct(segmentId, itemId, fields = {}) {
      return session.dispatch(updateProduct({ segmentId, itemId, fields }));
    },
    removeProduct(segmentId, itemId) {
      return session.dispatch(removeProduct({ segmentId, itemId }));
    },
    addService(input = {}) {
      return session.dispatch(addService(input));
    },
    updateService(segmentId, serviceId, fields = {}) {
      return session.dispatch(updateService({ segmentId, serviceId, fields }));
    },
    removeService(segmentId, serviceId) {
      return session.dispatch(removeService({ segmentId, serviceId }));
    },
    submitBooking(input = {}) {
      return session.dispatch(submitBooking(input));
    },
    getState() {
      return session.getState();
    },
    getView() {
      return getEventView(getSnapshot());
    },
    getEventView() {
      return getEventView(getSnapshot());
    },
    getSegments() {
      return getSegments(getSnapshot());
    },
    getActiveSegment() {
      return getActiveSegment(getSnapshot());
    },
    getSegmentByType(type) {
      return getSegmentByType(getSnapshot(), type);
    },
    getSegmentView(segmentId) {
      return getSegmentView(getSnapshot(), segmentId);
    },
    getLocationView(locationId) {
      return getLocationView(getSnapshot(), locationId);
    },
    getServiceView(serviceId) {
      return getServiceView(getSnapshot(), serviceId);
    },
    getProductWorkspaceView(input = {}) {
      return getProductWorkspaceView(getSnapshot(), input);
    },
    async getSegmentOptions() {
      return deps.segmentRepo?.getAll?.() ?? [];
    },
    async getLocationOptions() {
      return deps.locationService?.getOptions?.() ?? [];
    },
    async getServiceOptions() {
      return deps.serviceService?.getOptions?.() ?? [];
    },
    subscribe(listener) {
      return session.subscribe(listener);
    },
  };
}
