// containers/ProductOrderContainer/index.jsx
import { useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Box,
  Grid,
  Typography,
  Stack,
  Skeleton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ShoppingBasketOutlinedIcon from "@mui/icons-material/ShoppingBasketOutlined";

import { useHeader } from "../../providers/HeaderProvider";
import { useRouteContext } from "../../providers/RouteContext";
import { useWorkspace } from "../WorkspaceContainer/WorkspaceContext";
import deleteEventBooking from "../../../../event/delete.js";
import { useRepository } from "../../hooks/useRepository";

import useProductBooking from "./useProductOrder";
import ProductOfferCard from "./ProductOfferCard";
import OrderSummaryPanel from "./OrderSummaryPanel";
import OrderSummaryDrawer from "./OrderSummaryDrawer";

/**
 * Catalog browser + basket for an EventSegment's product orders.
 *
 * Expected route: /workspace/order/event/:eventOrderId/productOrder/:segmentId
 * The :productOrderId param acts as the target segment ID.
 */
export default function ProductOrderContainer() {
  const { eventOrderId, productOrderId: segmentId } = useParams();
  const navigate    = useNavigate();
  const repository  = useRepository();
  const { setHeader, resetHeader, cacheTitle } = useHeader();
  const { readOnly } = useRouteContext();
  const theme       = useTheme();
  const isMobile    = useMediaQuery(theme.breakpoints.down("md"));

  // Parent EventBooking from WorkspaceContainer context
  const { order: eventBooking } = useWorkspace();

  const {
    segment,
    productOrders,
    orderedMap,
    offers,
    loading,
    offersLoading,
    totalPrice,
    totalItems,
    saveItem,
    removeItem,
    clearAll,
  } = useProductOrder(eventOrderId, segmentId);

  // ─── Header ────────────────────────────────────────────────────────────────

  const handleDelete = useCallback(async () => {
    await deleteEventOrder({ id: eventOrderId }, repository);
    navigate("../..");
  }, [repository, eventOrderId, navigate]);

  useEffect(() => {
    const segmentTitle = segment?.title;
    const eventTitle   = eventOrder?.title;
    const title = segmentTitle
      ? `${segmentTitle} — продукти`
      : eventTitle
        ? `${eventTitle} — продукти`
        : "Продукти";

    setHeader({
      title,
      onDelete: !readOnly && eventBooking ? handleDelete : null,
    });

    if (eventOrderId && eventOrder?.title) cacheTitle(eventOrderId, eventBooking.title);
  }, [segment, eventOrder, handleDelete]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => resetHeader(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Build orderedItem shape for ProductOfferCard ──────────────────────────

  const getOrderedItem = (offerId) => {
    const po = orderedMap.get(offerId);
    if (!po) return null;
    return {
      itemId:     po.id,
      quantity:   po.quantity,
      unitPrice:  po.offerSnapshot?.price ?? 0,
      totalPrice: po.totalPrice,
    };
  };

  // ─── Content ───────────────────────────────────────────────────────────────

  const isLoading = loading || offersLoading;

  const contentArea = (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      {isLoading ? (
        <Grid container spacing={2}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 6, lg: 4 }}>
              <Skeleton
                variant="rounded"
                height={148}
                sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "14px" }}
              />
            </Grid>
          ))}
        </Grid>
      ) : offers.length === 0 ? (
        <Box sx={{ py: 10, textAlign: "center" }}>
          <ShoppingBasketOutlinedIcon sx={{ fontSize: 52, opacity: 0.18, mb: 1 }} />
          <Typography variant="body1" sx={{ opacity: 0.4 }}>
            Продуктів не знайдено
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {offers.map((offer) => (
            <Grid key={offer.id} size={{ xs: 12, sm: 6, md: 6, lg: 4 }}>
              <ProductOfferCard
                offer={offer}
                orderedItem={getOrderedItem(offer.id)}
                onSave={(offerId, quantity) => saveItem(offer, quantity)}
                onRemove={removeItem}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {isMobile && <Box sx={{ height: 72 }} />}
    </Box>
  );

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", pt: 1 }}>
      {segment?.title && (
        <Typography variant="h2" fontWeight={700} sx={{ lineHeight: 1.3, mb: 2 }}>
          {segment.title}
        </Typography>
      )}

      <Box sx={{ display: "flex", gap: 3, alignItems: "flex-start" }}>
        {contentArea}

        {!isMobile && (
          <OrderSummaryPanel
            orderItems={productOrders.map(po => ({
              itemDTO: {
                id: po.id,
                offerSnapshot: po.offerSnapshot,
                quantity: po.quantity,
                unitPrice: po.offerSnapshot?.price ?? 0,
                totalPrice: po.totalPrice,
              },
            }))}
            totalPrice={totalPrice}
            onRemove={(offerId) => removeItem(offerId)}
            onClearAll={clearAll}
          />
        )}
      </Box>

      {isMobile && (
        <OrderSummaryDrawer
          orderItems={productOrders.map(po => ({
            itemDTO: {
              id: po.id,
              offerSnapshot: po.offerSnapshot,
              quantity: po.quantity,
              unitPrice: po.offerSnapshot?.price ?? 0,
              totalPrice: po.totalPrice,
            },
          }))}
          totalPrice={totalPrice}
          totalItems={totalItems}
          onRemove={(offerId) => removeItem(offerId)}
          onClearAll={clearAll}
        />
      )}
    </Box>
  );
}

