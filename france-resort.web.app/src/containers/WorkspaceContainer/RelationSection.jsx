import React from "react";
import {
  Box,
  Card,
  CardActionArea,
  IconButton,
  Skeleton,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import ListCard from "../../components/ListCard";

/**
 * Renders a relation section (timeline or flex-wrap layout).
 *
 * @param {{
 *   relation: import("../../configs/schema").ItemRelation,
 *   list: Array,
 *   isLoading: boolean,
 *   data: object,
 *   repository: object,
 *   itemId: string,
 *   navigate: Function,
 *   onListChange: (relationKey: string, newList: Array) => void,
 *   onPickerOpen: (relation: object) => void,
 * }} props
 */
export default React.memo(function RelationSection({
  relation,
  list,
  isLoading,
  data,
  repository,
  itemId,
  navigate,
  onListChange,
  onPickerOpen,
  onItemClick,   // override: (item, index) => void — used for embedded modal editing
  onCreate,      // override: () => void — used for embedded section create
  onDelete,      // override: (item, index) => void — used for embedded section delete
}) {
  const totalStat = relation.getTotalStat?.(data);
  const canCreate = onCreate != null || !!relation.query?.create || !!relation.picker;
  const canAddMore = canCreate && (relation.maxItems == null || list.length < relation.maxItems);

  const handleCreate = async () => {
    if (onCreate) {
      await onCreate();
      return;
    }
    if (relation.picker) {
      onPickerOpen(relation);
    } else {
      try {
        const result = await relation.query.create(repository, itemId);
        const path = relation.routing?.afterCreate?.(result);
        if (path) {
          navigate(path);
        } else {
          const updated = await relation.query.list(repository, itemId);
          onListChange(relation.key, updated);
        }
      } catch (err) {
        console.error(`[RelationSection] createItem(${relation.key}):`, err);
      }
    }
  };

  const handleDelete = async (item, index) => {
    if (onDelete) {
      await onDelete(item, index);
      return;
    }
    await relation.query.delete(repository, item.id, itemId);
    const updated = await relation.query.list(repository, itemId);
    onListChange(relation.key, updated);
  };

  const handleItemClick = (item, index) => {
    if (onItemClick) {
      onItemClick(item, index);
      return;
    }
    const path = relation.routing?.onItemClick?.(item);
    if (path) navigate(path);
  };

  // ─── Timeline layout ───────────────────────────────────────────────────────

  if (relation.layout === "timeline") {
    const listSummary = relation.getSummary?.(list);

    const sortedList = relation.sortByTime
      ? [...list].sort((a, b) => {
          const ta = relation.sortByTime(a);
          const tb = relation.sortByTime(b);
          if (!ta && !tb) return 0;
          if (!ta) return 1;
          if (!tb) return -1;
          return ta < tb ? -1 : ta > tb ? 1 : 0;
        })
      : list;

    const timelineRows = isLoading
      ? [0, 1, 2].map((i) => (
          <Box key={i} sx={{ display: "flex", flexDirection: "column" }}>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Box sx={{ width: 20, display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "rgba(212,175,55,0.25)" }} />
              </Box>
              <Skeleton variant="text" width={80} sx={{ bgcolor: "rgba(255,255,255,0.06)" }} />
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ width: 20, display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                {i < 2 && <Box sx={{ width: "1px", flex: 1, bgcolor: "rgba(212,175,55,0.20)" }} />}
              </Box>
              <Box sx={{ flex: 1, pb: 2, pt: 0.75 }}>
                <Skeleton variant="rounded" height={120} sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "16px" }} />
              </Box>
            </Box>
          </Box>
        ))
      : [
          ...sortedList.map((item, index) => {
            const timeLabel = relation.getTimeLabel?.(item) ?? null;
            return (
              <Box key={item.id} sx={{ display: "flex", flexDirection: "column" }}>
                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                  <Box sx={{ width: 20, display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                    <Box sx={{
                      width: 10, height: 10, borderRadius: "50%",
                      bgcolor: "primary.main", opacity: 0.7, flexShrink: 0,
                      boxShadow: "0 0 0 3px rgba(212,175,55,0.15)",
                    }} />
                  </Box>
                  {timeLabel && (
                    <Typography variant="caption" sx={{
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      color: "text.secondary",
                      opacity: 0.85,
                      letterSpacing: "0.02em",
                    }}>
                      {timeLabel}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ display: "flex", gap: 2 }}>
                  <Box sx={{ width: 20, display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                    <Box sx={{ width: "1px", flex: 1, bgcolor: "rgba(212,175,55,0.20)" }} />
                  </Box>
                  <Box sx={{ flex: 1, pb: 2, pt: 0.75 }}>
                    <ListCard
                      {...relation.mapToCardProps(item, { index })}
                      onClick={() => handleItemClick(item, index)}
                      onDelete={(relation.query?.delete || onDelete) ? () => handleDelete(item, index) : undefined}
                    />
                  </Box>
                </Box>
              </Box>
            );
          }),
          canAddMore ? (
            <Box key="__add__" sx={{ display: "flex", flexDirection: "column" }}>
              <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                <Box sx={{ width: 20, display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                  <Box sx={{
                    width: 10, height: 10, borderRadius: "50%",
                    border: "2px dashed rgba(212,175,55,0.4)", flexShrink: 0,
                  }} />
                </Box>
              </Box>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: 20, flexShrink: 0 }} />
                <Box sx={{ flex: 1, pb: 2, pt: 0.75 }}>
                  <Card elevation={0} sx={{
                    borderRadius: "16px",
                    bgcolor: alpha("#D4AF37", 0.03),
                    border: "1px dashed rgba(212,175,55,0.25)",
                    transition: "border-color 0.2s, background-color 0.2s",
                    "&:hover": { borderColor: "primary.main", bgcolor: alpha("#D4AF37", 0.07) },
                  }}>
                    <CardActionArea
                      onClick={handleCreate}
                      sx={{ display: "flex", alignItems: "center", gap: 1, px: 2.5, py: 1.5, justifyContent: "flex-start" }}
                    >
                      <AddCircleOutlineIcon sx={{ fontSize: 22, color: "primary.main", opacity: 0.5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 600, color: "primary.main", opacity: 0.6 }}>
                        {relation.createLabel ?? "Додати"}
                      </Typography>
                    </CardActionArea>
                  </Card>
                </Box>
              </Box>
            </Box>
          ) : null,
        ].filter(Boolean);

    return (
      <Box sx={{ mt: 4 }}>
        {relation.label && (
          <Typography variant="overline" sx={{ opacity: 0.5, lineHeight: 1.2, display: "block", mb: 2, px: 0.5 }}>
            {relation.label}
          </Typography>
        )}
        <Box>{timelineRows}</Box>
        {listSummary && (
 <Stack direction="row" spacing={1} sx={{alignItems: "baseline", justifyContent: "flex-end", mt: 1, px: 0.5 }}>
            <Typography variant="body2" sx={{ opacity: 0.5 }}>{listSummary.label}</Typography>
            <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
              {listSummary.value}
            </Typography>
          </Stack>
        )}
      </Box>
    );
  }

  // ─── Table layout ──────────────────────────────────────────────────────────
  //
  // Renders all items in a single card.
  // Each row is split into two semantic groups via relation.mapToRowData(item, index):
  //   { title, unitMeta?, quantity, totalWeight?, totalPrice?, notes? }
  //
  // Left group  — product identity (title + unit details)
  // Right group — order quantities (×qty, total weight, total price)

  if (relation.layout === "table") {
    const subStats   = relation.getSubStats?.(data) ?? null;
    const leftStats  = subStats?.left  ?? [];
    const rightStat  = subStats?.right ?? totalStat;

    return (
      <Box sx={{ mt: 4 }}>
        <Box sx={{ mb: 2, px: 0.5 }}>
          <Typography variant="overline" sx={{ opacity: 0.5, lineHeight: 1.2, display: "block" }}>
            {relation.label}
          </Typography>
          {(leftStats.length > 0 || rightStat) && (
            <Typography variant="caption" sx={{ display: "block", color: "primary.main", fontWeight: 700, fontVariantNumeric: "tabular-nums", mt: 0.4 }}>
              {[...leftStats.map(s => s.value), rightStat].filter(Boolean).join(" · ")}
            </Typography>
          )}
        </Box>

        {isLoading ? (
          <Skeleton variant="rounded" height={120} sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "16px" }} />
        ) : list.length === 0 ? (
          <Card
            elevation={0}
            onClick={onCreate ?? undefined}
            sx={{
              borderRadius: "16px",
              bgcolor: alpha("#D4AF37", 0.03),
              border: "1px dashed rgba(212,175,55,0.25)",
              cursor: onCreate ? "pointer" : "default",
              transition: "border-color 0.2s, background-color 0.2s",
              ...(onCreate && { "&:hover": { borderColor: "primary.main", bgcolor: alpha("#D4AF37", 0.07) } }),
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 2.5, py: 2 }}>
              <AddCircleOutlineIcon sx={{ fontSize: 18, color: "primary.main", opacity: 0.5 }} />
              <Typography variant="body2" sx={{ fontWeight: 600, color: "primary.main", opacity: 0.6 }}>
                {relation.createLabel ?? "Додати"}
              </Typography>
            </Box>
          </Card>
        ) : (
          <Card
            elevation={0}
            sx={{
              position: "relative",
              overflow: "hidden",
              bgcolor: (theme) => alpha(theme.palette.background.paper, 0.4),
              backdropFilter: "blur(12px)",
              border: (theme) => `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              borderRadius: 2,
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                borderColor: "rgba(212,175,55,0.3)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                transform: "translateY(-2px)",
              },
              "&::before": {
                content: '""',
                position: "absolute",
                left: 0, top: 0, bottom: 0,
                width: "3px",
                bgcolor: "primary.main",
                borderTopRightRadius: "3px",
                borderBottomRightRadius: "3px",
                zIndex: 1,
              },
            }}
          >
            <CardActionArea onClick={onCreate} sx={{ height: "100%" }}>
              {list.map((item, index) => {
                const row = relation.mapToRowData?.(item, index) ?? {};
                return (
                  <Box
                    key={item.id ?? index}
                    sx={{
                      pl: 2.5, pr: 2.5, py: 1.25,
                      borderBottom: index < list.length - 1
                        ? (theme) => `1px solid ${alpha(theme.palette.divider, 0.07)}`
                        : "none",
                    }}
                  >
                    {/* Назва */}
                    <Typography variant="body2" noWrap sx={{ fontWeight: 700, lineHeight: 1.4, letterSpacing: "0.01em" }}>
                      {row.title ?? "—"}
                    </Typography>

                    {/* Вага · ціна одиниці */}
                    {row.unitMeta && (
                      <Typography variant="caption" noWrap sx={{ display: "block", opacity: 0.28, lineHeight: 1.3, mt: 0.15 }}>
                        {row.unitMeta}
                      </Typography>
                    )}

                    {/* Кількість · загальна вага · загальна ціна */}
                    <Typography variant="caption" sx={{ display: "block", color: "primary.main", fontWeight: 400, fontVariantNumeric: "tabular-nums", mt: 0.75 }}>
                      {[`×${row.quantity ?? 1}`, row.totalWeight, row.totalPrice].filter(Boolean).join(" · ")}
                    </Typography>

                    {/* Коментар */}
                    {row.notes && (
                      <Typography variant="caption" sx={{ display: "block", opacity: 0.28, fontStyle: "italic", mt: 0.4, lineHeight: 1.3 }}>
                        {row.notes}
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </CardActionArea>
          </Card>
        )}
      </Box>
    );
  }

  // ─── Scroll layout ─────────────────────────────────────────────────────────

  if (relation.layout === "scroll") {
    const cardW = relation.cardMinWidth ?? 220;
    const cardSx = { flexShrink: 0, width: cardW, scrollSnapAlign: "start", display: "flex" };

    return (
      <Box sx={{ mt: 4 }}>
        {(relation.label || totalStat != null) && (
          <Box sx={{ mb: 2, px: 0.5 }}>
            <Typography variant="overline" sx={{ opacity: 0.5, lineHeight: 1.2, display: "block" }}>
              {relation.label}
            </Typography>
            {!isLoading && list.length > 1 && (
 <Stack direction="row" spacing={1.5} sx={{alignItems: "baseline", mt: 0.4 }}>
                <Typography variant="body2" sx={{ color: "primary.main", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
                  ×{list.length}
                </Typography>
                {totalStat != null && (
                  <Typography variant="body2" sx={{ color: "primary.main", fontWeight: 700, fontVariantNumeric: "tabular-nums", opacity: 0.75 }}>
                    {totalStat}
                  </Typography>
                )}
              </Stack>
            )}
          </Box>
        )}
        <Box
          sx={{
            display: "flex",
            gap: 2,
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            pb: 1,
            "&::-webkit-scrollbar": { height: 4 },
            "&::-webkit-scrollbar-track": { bgcolor: "transparent" },
            "&::-webkit-scrollbar-thumb": { bgcolor: "rgba(212,175,55,0.25)", borderRadius: 2 },
          }}
        >
          {isLoading
            ? [0, 1, 2].map(i => (
                <Box key={i} sx={cardSx}>
                  <Skeleton variant="rounded" height={110} sx={{ flex: 1, bgcolor: "rgba(255,255,255,0.04)", borderRadius: "16px" }} />
                </Box>
              ))
            : [
                ...list.map((item, index) => (
                  <Box key={item.id ?? index} sx={cardSx}>
                    <ListCard
                      {...relation.mapToCardProps(item, { index })}
                      onClick={() => handleItemClick(item, index)}
                      onDelete={(relation.query?.delete || onDelete) ? () => handleDelete(item, index) : undefined}
                    />
                  </Box>
                )),
                canAddMore ? (
                  <Box key="__add__" sx={cardSx}>
                    <Card
                      elevation={0}
                      sx={{
                        flex: 1,
                        minHeight: 110,
                        borderRadius: "16px",
                        bgcolor: alpha("#D4AF37", 0.03),
                        border: "1px dashed rgba(212,175,55,0.25)",
                        transition: "border-color 0.2s, background-color 0.2s",
                        "&:hover": { borderColor: "primary.main", bgcolor: alpha("#D4AF37", 0.07) },
                      }}
                    >
                      <CardActionArea
                        onClick={handleCreate}
                        sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, py: 3 }}
                      >
                        <AddCircleOutlineIcon sx={{ fontSize: 28, color: "primary.main", opacity: 0.5 }} />
                        <Typography variant="body2" sx={{ fontWeight: 600, color: "primary.main", opacity: 0.6 }}>
                          {relation.createLabel ?? "Додати"}
                        </Typography>
                      </CardActionArea>
                    </Card>
                  </Box>
                ) : null,
              ].filter(Boolean)
          }
        </Box>
      </Box>
    );
  }

  // ─── Flex-wrap layout ──────────────────────────────────────────────────────

  const cardMinWidth = relation.cardMinWidth ?? 260;
  const cardFlexBasis = typeof cardMinWidth === "string" ? cardMinWidth : `${cardMinWidth}px`;
  const cardItemSx = { flex: `1 1 ${cardFlexBasis}`, minWidth: cardFlexBasis, maxWidth: "100%", display: "flex" };

  const addCard = canAddMore ? (
    <Box sx={cardItemSx}>
      <Card
        elevation={0}
        sx={{
          flex: 1,
          minHeight: 110,
          borderRadius: "16px",
          bgcolor: alpha("#D4AF37", 0.03),
          border: "1px dashed rgba(212,175,55,0.25)",
          transition: "border-color 0.2s, background-color 0.2s",
          "&:hover": { borderColor: "primary.main", bgcolor: alpha("#D4AF37", 0.07) },
        }}
      >
        <CardActionArea
          onClick={handleCreate}
          sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, py: 3 }}
        >
          {relation.icon
            ? <relation.icon sx={{ fontSize: 28, color: "primary.main", opacity: 0.5 }} />
            : <AddCircleOutlineIcon sx={{ fontSize: 28, color: "primary.main", opacity: 0.5 }} />
          }
          <Typography variant="body2" sx={{ fontWeight: 600, color: "primary.main", opacity: 0.6 }}>
            {relation.createLabel ?? "Додати"}
          </Typography>
        </CardActionArea>
      </Card>
    </Box>
  ) : null;

  const listSummary = relation.getSummary?.(list);

  const listContent = isLoading ? (
 <Stack direction="row" gap={2} sx={{flexWrap: "wrap", mt: 1 }}>
      {[0, 1, 2].map((i) => (
        <Box key={i} sx={cardItemSx}>
          <Skeleton variant="rounded" height={110} sx={{ flex: 1, bgcolor: "rgba(255,255,255,0.04)", borderRadius: "16px" }} />
        </Box>
      ))}
    </Stack>
  ) : list.length === 0 && !canCreate ? (
    <Box sx={{ py: 6, textAlign: "center", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: "16px", mt: 1 }}>
      <Typography variant="body1" sx={{ opacity: 0.4 }}>Список порожній</Typography>
    </Box>
  ) : (
    <>
 <Stack direction="row" gap={2} sx={{flexWrap: "wrap", mt: 1 }}>
        {list.map((item, index) => (
          <Box key={item.id ?? index} sx={cardItemSx}>
            <ListCard
              {...relation.mapToCardProps(item, { index })}
              onClick={() => handleItemClick(item, index)}
              onDelete={(relation.query?.delete || onDelete) ? () => handleDelete(item, index) : undefined}
            />
          </Box>
        ))}
        {addCard}
      </Stack>
      {listSummary && (
 <Stack direction="row" spacing={1} sx={{alignItems: "baseline", justifyContent: "flex-end", mt: 2, px: 0.5 }}>
          <Typography variant="body2" sx={{ opacity: 0.5 }}>{listSummary.label}</Typography>
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
            {listSummary.value}
          </Typography>
        </Stack>
      )}
    </>
  );

  return (
    <Box sx={{ mt: 4 }}>
      {(relation.label || totalStat != null) && (
        <Stack
          direction="row"
 
 
          sx={{ mb: 1.5, px: 0.5 }}
        >
          <Box>
            {relation.label && (
              <Typography variant="overline" sx={{ opacity: 0.5, lineHeight: 1.2, display: "block" }}>
                {relation.label}
              </Typography>
            )}
            {relation.subtitle && (
              <Typography variant="caption" sx={{ opacity: 0.35 }}>
                {relation.subtitle}
              </Typography>
            )}
          </Box>
          {totalStat != null && (
            <Typography variant="subtitle1" color="primary.main" sx={{ fontWeight: 700 }}>
              {totalStat}
            </Typography>
          )}
        </Stack>
      )}
      {listContent}
    </Box>
  );
});
