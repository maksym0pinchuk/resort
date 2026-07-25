import { eventBookingFacade } from "../../singletons.js";

/**
 * WorkspaceConfig: EventBooking → Segment → Product order detail.
 *
 * Route: /workspace/event-order/:eventOrderId/segment/:segmentId/product/:productOrderId
 *
 * @type {import("../../configs/schema").WorkspaceConfig}
 */

const productDetailSection = {
  key:   "productDetail",
  label: "Продукт",

  query: async (_, params) => {
    await eventBookingFacade.startBooking({ eventId: params.eventOrderId });
    const view = eventBookingFacade.getProductWorkspaceView({ segmentId: params.segmentId });
    const item = (view?.items ?? []).find(o => o.id === params.productOrderId);
    if (!item) throw new Error(`Product not found: ${params.productOrderId}`);
    return item;
  },

  actions: {
    delete: async (_, _id, params) => {
      await eventBookingFacade.startBooking({ eventId: params.eventOrderId });
      await eventBookingFacade.removeProduct(params.segmentId, params.productOrderId);
    },
  },

  fields: [
    { key: "quantity",   type: "number", path: "quantity",   label: "Кількість",                           gridSize: 6, order: 10 },
    { key: "totalPrice", type: "number", path: "totalPrice", label: "Вартість", readOnly: true, endAdornment: "₴", gridSize: 6, order: 20 },
    { key: "notes",      type: "text",   path: "notes",      label: "Нотатки",                                          order: 30 },
  ],
};

export const config = {
  routing: {
    paramName: "eventOrderId",
  },

  caption: "Продукт сегменту події",

  label: "Продукт",

  breadcrumbs: [
    {
      labelQuery: async (_, params) => {
        await eventBookingFacade.startBooking({ eventId: params.eventOrderId });
        const view = eventBookingFacade.getEventView();
        return view?.title || `Замовлення ${params.eventOrderId}`;
      },
      url: (params) => `/workspace/event/${params.eventOrderId}`,
    },
    {
      labelQuery: async (_, params) => {
        await eventBookingFacade.startBooking({ eventId: params.eventOrderId });
        const segment = eventBookingFacade.getSegmentView(params.segmentId);
        return segment?.title || `Сегмент ${params.segmentId}`;
      },
      url: (params) => `/workspace/event/segment/${params.segmentId}`,
    },
  ],

  sections: [
    productDetailSection,
  ],
};
