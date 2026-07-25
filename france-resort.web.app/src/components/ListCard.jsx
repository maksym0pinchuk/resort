// src/components/ui/ListCard.js
import PropTypes from "prop-types";
import {
  Box,
  Checkbox,
  Typography,
  Stack,
  Chip,
  Card,
  CardActionArea,
  CardContent,
  IconButton,
  styled,
  alpha,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";

const StyledCard = styled(Card)(({ theme, indicatorcolor }) => ({
  position: "relative",
  overflow: "hidden",
  width: "100%",
  backgroundColor: alpha(theme.palette.background.paper, 0.4),
  backdropFilter: "blur(12px)",
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  borderRadius: theme.shape.borderRadius * 2,
  transition: "all 0.2s ease-in-out",

  "&:hover": {
    borderColor: alpha(indicatorcolor || theme.palette.primary.main, 0.3),
    boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.08)}`,
    transform: "translateY(-2px)",
  },

  "&::before": {
    content: '""',
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "3px",
    backgroundColor: indicatorcolor || theme.palette.primary.main,
    borderTopRightRadius: "3px",
    borderBottomRightRadius: "3px",
    zIndex: 1,
  },
}));

const MetaItem = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: theme.spacing(0.75),
  color: theme.palette.text.secondary,
  fontSize: "0.82rem",
  lineHeight: 1.4,
  "& .MuiSvgIcon-root": {
    fontSize: "1rem",
    color: theme.palette.text.secondary,
    opacity: 0.55,
    marginTop: "1px",
    flexShrink: 0,
  },
}));

export default function ListCard({
  overline,
  title,
  primaryStat,
  secondaryStat,
  media,
  details = [],
  tags = [],
  indicatorColor,
  onClick,
  onDelete,
  actionButton,
  selected,
  onSelect,
  compact = false,
}) {
  if (compact) {
    return (
      <StyledCard elevation={0} indicatorcolor={indicatorColor} sx={{ position: "relative" }}>
        {onDelete && (
          <Box sx={{ position: "absolute", top: 6, right: 6, zIndex: 2 }}>
            <IconButton
              size="small"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              sx={{ color: "text.disabled", p: 0.5, borderRadius: 1, "&:hover": { color: "error.main", bgcolor: alpha("#d32f2f", 0.08) } }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Box>
        )}
        <CardActionArea onClick={onClick} sx={{ height: "100%" }}>
          <CardContent sx={{ p: 2, display: "flex", flexDirection: "column", gap: 0.4, height: "100%" }}>
            <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.4, letterSpacing: "0.01em", pr: onDelete ? 2 : 0 }}>
              {title}
            </Typography>
            {primaryStat && (
              <Typography variant="caption" sx={{ color: "primary.main", opacity: 0.5, fontVariantNumeric: "tabular-nums" }}>
                {primaryStat}
              </Typography>
            )}
          </CardContent>
        </CardActionArea>
      </StyledCard>
    );
  }

  return (
    <StyledCard elevation={0} indicatorcolor={indicatorColor} sx={{ position: "relative" }}>
      {(onDelete || actionButton) && (
        <Box sx={{ position: "absolute", top: 6, right: 6, zIndex: 2, display: "flex", gap: 0.5, alignItems: "center" }}>
          {actionButton}
          {onDelete && (
            <IconButton
              size="small"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              sx={{
                color: "text.disabled", p: 0.5, borderRadius: 1,
                "&:hover": { color: "error.main", bgcolor: alpha("#d32f2f", 0.08) },
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 15 }} />
            </IconButton>
          )}
        </Box>
      )}
      <CardActionArea onClick={onClick} sx={{ height: "100%" }}>
        <CardContent sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>

          {/* ЗОНА 1: Заголовок */}
          <Stack direction="row" spacing={1.5} sx={{ alignItems: "flex-start" }}>

            {onSelect && (
              <Checkbox
                size="small"
                checked={!!selected}
                onChange={e => { e.stopPropagation(); onSelect(); }}
                onClick={e => e.stopPropagation()}
                sx={{
                  mt: '-2px', p: 0.3, flexShrink: 0,
                  color: 'text.disabled',
                  '&.Mui-checked': { color: '#64b5f6' },
                  opacity: selected ? 1 : 0.35,
                  transition: 'opacity 0.15s',
                  '.MuiCard-root:hover &': { opacity: 1 },
                }}
              />
            )}

            {media && (
              <Box sx={{ width: 44, height: 44, borderRadius: 1.5, overflow: "hidden", flexShrink: 0, bgcolor: "action.hover" }}>
                {media}
              </Box>
            )}

            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              {overline && (
                <Typography
                  variant="overline"
                  sx={{
                    display: "block",
                    lineHeight: 1.2,
                    mb: 0.5,
                    fontSize: "0.62rem",
                    letterSpacing: "0.1em",
                    color: "primary.main",
                    opacity: 0.65,
                  }}
                >
                  {overline}
                </Typography>
              )}
              <Typography
                variant="subtitle1"
                fontWeight={600}
                sx={{
                  lineHeight: 1.3,
                  wordBreak: "break-word",
                  pr: onDelete ? 2 : 0,
                }}
              >
                {title}
              </Typography>
              {(primaryStat || secondaryStat) && (
                <Stack direction="row" spacing={0.75} sx={{ mt: 0.75 }}>
                  {primaryStat && (
                    <Box
                      sx={{
                        px: 1,
                        py: 0.25,
                        borderRadius: 1,
                        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight={700} color="primary.main" sx={{ lineHeight: 1.4 }}>
                        {primaryStat}
                      </Typography>
                    </Box>
                  )}
                  {secondaryStat && (
                    <Typography variant="caption" color="text.disabled">
                      {secondaryStat}
                    </Typography>
                  )}
                </Stack>
              )}
            </Box>
          </Stack>

          {/* ЗОНА 2: Деталі */}
          {details.length > 0 && (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, rowGap: 1, mt: "auto" }}>
              {details.map((item, index) => {
                if (item.flexBreak) {
                  return <Box key={index} sx={{ width: "100%", height: 0 }} />;
                }
                if (item.sectionLabel) {
                  return (
                    <Box key={index} sx={{ width: "100%", mt: index === 0 ? 0 : 0.75 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: "primary.main", opacity: 0.4, flexShrink: 0 }} />
                        <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "text.disabled", fontSize: "0.6rem" }}>
                          {item.sectionLabel}
                        </Typography>
                      </Box>
                      {item.price && (
                        <Typography variant="caption" sx={{ display: "block", color: "primary.main", fontWeight: 700, fontVariantNumeric: "tabular-nums", mt: 0.3, pl: "10px" }}>
                          {item.price}
                        </Typography>
                      )}
                    </Box>
                  );
                }
                if (item.divider) {
                  return <Box key={index} sx={{ width: "100%", height: "1px", bgcolor: "divider", opacity: 0.12 }} />;
                }
                if (item.namedItem) {
                  const NIcon = item.namedItem.Icon;
                  return (
                    <Box key={index} sx={{ width: "100%" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        {NIcon && <NIcon sx={{ fontSize: "0.85rem !important", color: "text.secondary", opacity: 0.5, flexShrink: 0 }} />}
                        <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", lineHeight: 1.3 }}>
                          {item.namedItem.name}
                        </Typography>
                      </Box>
                      {item.namedItem.price && (
                        <Typography variant="caption" sx={{
                          display: "block",
                          pl: NIcon ? "calc(0.85rem + 6px)" : 0,
                          color: "primary.main",
                          fontVariantNumeric: "tabular-nums",
                          fontWeight: 600,
                          opacity: 0.7,
                          lineHeight: 1.4,
                          mt: 0.2,
                        }}>
                          {item.namedItem.price}
                        </Typography>
                      )}
                    </Box>
                  );
                }
                if (item.productRow) {
                  const pr = item.productRow;
                  const PIcon = pr.Icon;
                  return (
                    <Box key={index} sx={{ width: "100%" }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                        {PIcon && <PIcon sx={{ fontSize: "0.85rem !important", color: "text.secondary", opacity: 0.5, flexShrink: 0 }} />}
                        <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", lineHeight: 1.4 }}>
                          {pr.name}
                        </Typography>
                      </Box>
                      {pr.unitMeta && (
                        <Typography variant="caption" sx={{ display: "block", opacity: 0.28, lineHeight: 1.3, mt: 0.1, pl: PIcon ? "calc(0.85rem + 6px)" : 0 }}>
                          {pr.unitMeta}
                        </Typography>
                      )}
                      <Typography variant="caption" sx={{ display: "block", color: "primary.main", fontWeight: 400, fontVariantNumeric: "tabular-nums", mt: 0.4, pl: PIcon ? "calc(0.85rem + 6px)" : 0 }}>
                        {[`×${pr.qty}`, pr.totalWeight, pr.totalPrice].filter(Boolean).join(" · ")}
                      </Typography>
                    </Box>
                  );
                }
                return (
                  <MetaItem key={index} sx={!item.icon ? { pl: "calc(1rem + 6px)" } : undefined}>
                    {item.icon}
                    <span>{item.text}</span>
                  </MetaItem>
                );
              })}
            </Box>
          )}

          {/* ЗОНА 3: Теги */}
          {tags.length > 0 && (
            <Stack direction="row" gap={0.75} sx={{ flexWrap: "wrap", pt: 1.5, borderTop: "1px solid", borderColor: "divider" }}>
              {tags.map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  size="small"
                  variant="outlined"
                  sx={{
                    borderRadius: 1,
                    height: 22,
                    fontSize: "0.68rem",
                    fontWeight: 600,
                    color: "text.secondary",
                    borderColor: "divider",
                    bgcolor: "transparent",
                  }}
                />
              ))}
            </Stack>
          )}

        </CardContent>
      </CardActionArea>
    </StyledCard>
  );
}

ListCard.propTypes = {
  overline: PropTypes.string,
  title: PropTypes.node.isRequired,
  primaryStat: PropTypes.node,
  secondaryStat: PropTypes.node,
  media: PropTypes.node,
  details: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.shape({ icon: PropTypes.node, text: PropTypes.node }),
      PropTypes.shape({ flexBreak: PropTypes.bool }),
      PropTypes.shape({ sectionLabel: PropTypes.string, price: PropTypes.string }),
      PropTypes.shape({ namedItem: PropTypes.shape({ Icon: PropTypes.elementType, name: PropTypes.node, price: PropTypes.string }) }),
      PropTypes.shape({ productRow: PropTypes.shape({ name: PropTypes.node, unitMeta: PropTypes.string, qty: PropTypes.number, totalWeight: PropTypes.string, totalPrice: PropTypes.string }) }),
    ])
  ),
  tags: PropTypes.arrayOf(PropTypes.string),
  indicatorColor: PropTypes.string,
  onClick: PropTypes.func,
  onDelete: PropTypes.func,
  actionButton: PropTypes.node,
  selected: PropTypes.bool,
  onSelect: PropTypes.func,
};
