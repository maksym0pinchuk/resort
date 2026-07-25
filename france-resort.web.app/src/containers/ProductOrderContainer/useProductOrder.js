// containers/ProductOrderContainer/useProductBooking.js
import { useState, useCallback, useEffect, useMemo } from "react";

import { useRepository } from "../../hooks/useRepository";
import getEventBooking from "../../../../event/get.js";
import addProductBooking from "../../../../event/addProductBooking.js";
import updateProductBooking from "../../../../event/updateProductBooking.js";
import removeProductBooking from "../../../../event/removeProductBooking.js";
import listProductOffers from "../../../../event/listProductOffers.js";

/**
 * Manages product orders for a specific segment within an EventBooking.
 *
 * @param {string} eventOrderId
 * @param {string} segmentId  - the segment whose productOrders we're editing
 */
export default function useProductOrder(eventOrderId, segmentId) {
  const repository = useRepository();

  const [segment, setSegment]           = useState(null);
  const [offers, setOffers]             = useState([]);
  const [loading, setLoading]           = useState(true);
  const [offersLoading, setOffersLoading] = useState(false);

  // ─── Derived ───────────────────────────────────────────────────────────────

  const productOrders = segment?.productOrders ?? [];

  // Map<contextId (offerId), EventProductBooking DTO>
  const orderedMap = useMemo(() => {
    const map = new Map();
    for (const po of productOrders) {
      if (po.contextId) map.set(po.contextId, po);
    }
    return map;
  }, [productOrders]);

  const totalPrice = useMemo(
    () => productOrders.reduce((sum, po) => sum + (po.totalPrice ?? 0), 0),
    [productOrders]
  );

  // ─── Load ──────────────────────────────────────────────────────────────────

  const reloadSegment = useCallback(async () => {
    const order = await getEventOrder({ id: eventOrderId }, repository);
    const seg = order?.segments?.find(s => s.id === segmentId) ?? null;
    setSegment(seg);
    return seg;
  }, [repository, eventOrderId, segmentId]);

  useEffect(() => {
    if (!eventOrderId || !segmentId) return;
    let cancelled = false;
    setLoading(true);

    Promise.all([
      reloadSegment(),
      (async () => {
        setOffersLoading(true);
        const list = await listProductOffers(repository);
        if (!cancelled) setOffers(list ?? []);
        setOffersLoading(false);
      })(),
    ]).finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [eventOrderId, segmentId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Item actions ──────────────────────────────────────────────────────────

  const saveItem = useCallback(
    async (offer, quantity) => {
      const existing = orderedMap.get(offer.id);
      const totalPriceValue = (offer.price ?? 0) * quantity;

      if (existing) {
        await updateProductOrder(
          {
            bookingId: eventOrderId,
            segmentId,
            productOrderId: existing.id,
            quantity,
            totalPrice: totalPriceValue,
          },
          repository
        );
      } else {
        await addProductOrder(
          {
            bookingId: eventOrderId,
            segmentId,
            contextId: offer.id,
            offerSnapshot: {
              offerId: offer.id,
              title: offer.title,
              category: offer.category,
              price: offer.price,
              currency: offer.currency,
              weightG: offer.weightG,
              volumeMl: offer.volumeMl,
            },
            quantity,
            totalPrice: totalPriceValue,
          },
          repository
        );
      }
      await reloadSegment();
    },
    [repository, eventOrderId, segmentId, orderedMap, reloadSegment]
  );

  const removeItem = useCallback(
    async (offerId) => {
      const existing = orderedMap.get(offerId);
      if (!existing) return;
      await removeProductOrder(
        { bookingId: eventOrderId, segmentId, productOrderId: existing.id },
        repository
      );
      await reloadSegment();
    },
    [repository, eventOrderId, segmentId, orderedMap, reloadSegment]
  );

  const clearAll = useCallback(async () => {
    await Promise.all(
      productOrders.map(po =>
        removeProductOrder(
          { bookingId: eventOrderId, segmentId, productOrderId: po.id },
          repository
        )
      )
    );
    await reloadSegment();
  }, [repository, eventOrderId, segmentId, productOrders, reloadSegment]);

  return {
    segment,
    productOrders,
    orderedMap,
    offers,
    loading,
    offersLoading,
    totalPrice,
    totalItems: orderedMap.size,
    saveItem,
    removeItem,
    clearAll,
  };
}

