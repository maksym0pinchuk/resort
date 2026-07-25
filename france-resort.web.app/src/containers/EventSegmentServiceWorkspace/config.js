import { eventBookingFacade } from "../../singletons.js";

export const config = {
  routing: {
    paramName:   "id",
    afterDelete: ({ segmentId }) => `/workspace/event/segment/${segmentId}`,
    contextFromProjection: (p) => ({ eventId: p?.eventId, segmentId: p?.segmentId }),
  },

  query: async (_, { id: serviceId }) => {
    await eventBookingFacade.startBooking({ serviceId });
    return eventBookingFacade.getServiceView(serviceId);
  },

  caption: "Послуга сегменту",

  label: (_, p) => p?.title || "Послуга",

  actions: {
    update: async (_, payload, { id: serviceId, eventId, segmentId }) => {
      await eventBookingFacade.startBooking({ eventId, segmentId, serviceId });
      await eventBookingFacade.updateService(segmentId, serviceId, payload);
      return eventBookingFacade.getServiceView(serviceId);
    },

    delete: async (_, __, { id: serviceId, eventId, segmentId }) => {
      await eventBookingFacade.startBooking({ eventId, segmentId, serviceId });
      await eventBookingFacade.removeService(segmentId, serviceId);
      return eventBookingFacade.getSegmentView(segmentId);
    },
  },

  breadcrumbs: [
    {
      labelQuery: async (_, { eventId }) => {
        await eventBookingFacade.startBooking({ eventId });
        return eventBookingFacade.getEventView()?.title || `Подія ${eventId}`;
      },
      url: ({ eventId }) => `/workspace/event/order/${eventId}`,
    },
    {
      labelQuery: async (_, { segmentId }) => {
        await eventBookingFacade.startBooking({ segmentId });
        return eventBookingFacade.getSegmentView(segmentId)?.title || `Сегмент ${segmentId}`;
      },
      url: ({ segmentId }) => `/workspace/event/segment/${segmentId}`,
    },
  ],

  nodes: [
    {
      type:        "title",
      key:         "title",
      path:        "title",
      placeholder: "Назва послуги",
      order:       0,
    },
    {
      type:         "number",
      key:          "totalPrice",
      path:         "totalPrice",
      label:        "Вартість",
      endAdornment: "₴",
      gridSize:     6,
      order:        20,
    },
    {
      type:  "text",
      key:   "notes",
      path:  "notes",
      label: "Нотатки",
      order: 30,
    },
  ],
};
