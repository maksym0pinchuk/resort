import { useCallback, useMemo, useRef, useState } from 'react';
import { eventBookingFacade } from '../../singletons.js';

function hydrateFromItems(items) {
  const selection = {};

  for (const item of items ?? []) {
    const productId = item.offerSnapshot?.id ?? item.productId;
    if (!productId) continue;

    selection[productId] = {
      itemId:        item.id,
      productId,
      offerSnapshot: item.offerSnapshot,
      contextId:     item.contextId ?? 'restaurant',
      quantity:      item.quantity ?? 1,
      notes:         item.notes ?? '',
      unitPrice:     item.offerSnapshot?.price ?? item.unitPrice ?? 0,
      totalPrice:    item.totalPrice ?? 0,
    };
  }

  return selection;
}

export function useProductSelection({ eventId, segmentId, initialItems }) {
  const [selection, setSelection] = useState(() => hydrateFromItems(initialItems));
  const selectionRef = useRef(selection);
  const debounceRef = useRef({});

  selectionRef.current = selection;

  const refresh = useCallback(async () => {
    await eventBookingFacade.startBooking({ eventId, segmentId });
    const view = eventBookingFacade.getProductWorkspaceView({ segmentId });
    const nextSelection = hydrateFromItems(view?.items ?? []);
    setSelection(nextSelection);
    return nextSelection;
  }, [eventId, segmentId]);

  const add = useCallback(async (product) => {
    const optimisticEntry = {
      itemId:        null,
      productId:     product.id,
      offerSnapshot: {
        id:          product.id,
        name:        product.title,
        price:       product.facets?.price ?? 0,
        weight:      product.attributes?.weight ?? null,
        type:        product.facets?.subtype ?? null,
        description: product.subtitle ?? null,
      },
      contextId:     'restaurant',
      quantity:      1,
      notes:         '',
      unitPrice:     product.facets?.price ?? 0,
      totalPrice:    product.facets?.price ?? 0,
    };

    setSelection(prev => ({ ...prev, [product.id]: optimisticEntry }));

    try {
      await eventBookingFacade.startBooking({ eventId, segmentId });
      await eventBookingFacade.addProduct({
        eventId,
        segmentId,
        product,
        contextId: 'restaurant',
        quantity: 1,
        totalPrice: product.facets?.price ?? 0,
      });
      await refresh();
    } catch (err) {
      console.error('[useProductSelection] add failed', err);
      setSelection(prev => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
    }
  }, [eventId, segmentId, refresh]);

  const updateQuantity = useCallback((productId, quantity) => {
    const nextQuantity = Math.max(1, quantity);
    setSelection(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        quantity: nextQuantity,
        totalPrice: (prev[productId]?.unitPrice ?? 0) * nextQuantity,
      },
    }));

    clearTimeout(debounceRef.current[productId]);
    debounceRef.current[productId] = setTimeout(async () => {
      const entry = selectionRef.current[productId] ?? null;
      const itemId = entry?.itemId ?? null;
      if (!itemId) {
        await refresh();
        return;
      }

      try {
        await eventBookingFacade.startBooking({ eventId, segmentId });
        await eventBookingFacade.updateProduct(segmentId, itemId, {
          quantity: nextQuantity,
          totalPrice: (entry?.unitPrice ?? 0) * nextQuantity,
        });
        await refresh();
      } catch (err) {
        console.error('[useProductSelection] updateQuantity failed', err);
      }
    }, 500);
  }, [eventId, segmentId, refresh]);

  const updateNotes = useCallback((productId, notes) => {
    setSelection(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        notes,
      },
    }));

    const notesKey = `${productId}:notes`;
    clearTimeout(debounceRef.current[notesKey]);
    debounceRef.current[notesKey] = setTimeout(async () => {
      const entry = selectionRef.current[productId] ?? null;
      if (!entry?.itemId) {
        await refresh();
        return;
      }

      try {
        await eventBookingFacade.startBooking({ eventId, segmentId });
        await eventBookingFacade.updateProduct(segmentId, entry.itemId, { notes });
        await refresh();
      } catch (err) {
        console.error('[useProductSelection] updateNotes failed', err);
      }
    }, 700);
  }, [eventId, segmentId, refresh]);

  const remove = useCallback(async (productId) => {
    const entry = selectionRef.current[productId];
    setSelection(prev => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });

    if (!entry?.itemId) return;

    try {
      await eventBookingFacade.startBooking({ eventId, segmentId });
      await eventBookingFacade.removeProduct(segmentId, entry.itemId);
      await refresh();
    } catch (err) {
      console.error('[useProductSelection] remove failed', err);
    }
  }, [eventId, segmentId, refresh]);

  const totalPrice = useMemo(
    () => Object.values(selection).reduce((sum, entry) => sum + ((entry.unitPrice ?? 0) * (entry.quantity ?? 1)), 0),
    [selection],
  );

  const totalItems = useMemo(
    () => Object.keys(selection).length,
    [selection],
  );

  return {
    selection,
    pendingSlots: [],
    add,
    updateQuantity,
    updateNotes,
    remove,
    totalPrice,
    totalItems,
  };
}
