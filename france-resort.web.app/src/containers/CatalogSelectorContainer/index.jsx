// containers/CatalogSelectorContainer/index.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  Divider,
  CircularProgress,
  alpha,
  useTheme,
} from "@mui/material";

/**
 * A catalog-style dialog for selecting an item from a list.
 *
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   title?: string,
 *   repository: any,
 *   picker: {
 *     fetchOptions: (repository: any) => Promise<any[]>,
 *     mapToListItem: (opt: any) => { id: string, title: string, subtitle?: string },
 *   },
 *   onSelect: (opt: any) => void,
 * }} props
 */
export default function CatalogSelectorContainer({
  open,
  onClose,
  title,
  repository,
  picker,
  onSelect,
  excludeIds = [],
}) {
  const theme = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !picker) return;
    let cancelled = false;
    setLoading(true);
    picker.fetchOptions({ repository })
      .then((result) => { if (!cancelled) setItems(result); })
      .catch((err) => console.error("[CatalogSelectorContainer] fetchItems:", err))
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [open, repository, picker]);

  useEffect(() => {
    if (!open) setItems([]);
  }, [open]);

  const mappedItems = useMemo(
    () => items
      .map((opt) => ({ raw: opt, item: picker?.mapToListItem(opt) ?? { id: opt.id, title: opt.title } }))
      .filter(({ item }) => !excludeIds.includes(item.id)),
    [items, picker, excludeIds],
  );

  function handleSelect(raw) {
    onSelect(raw);
    onClose();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            height: 480,
            borderRadius: "20px",
            bgcolor: "background.paper",
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      <DialogTitle sx={{ fontWeight: 800, pb: 1.5, flexShrink: 0 }}>
        {title ?? "Оберіть елемент"}
      </DialogTitle>

      <Divider sx={{ opacity: 0.1 }} />

      <DialogContent sx={{ p: 0, overflow: "hidden", flexGrow: 1 }}>
        <Box sx={{ height: "100%", overflowY: "auto" }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
              <CircularProgress size={32} color="primary" />
            </Box>
          ) : mappedItems.length === 0 ? (
            <Box sx={{ py: 8, textAlign: "center" }}>
              <Typography variant="body2" color="text.disabled">
                Немає доступних пропозицій
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {mappedItems.map(({ raw, item }) => (
                <ListItemButton
                  key={item.id}
                  sx={{
                    px: 3,
                    py: 2,
                    borderBottom: "1px solid",
                    borderColor: alpha(theme.palette.divider, 0.06),
                    "&:last-child": { borderBottom: "none" },
                  }}
                  onClick={() => handleSelect(raw)}
                >
                  <ListItemText
                    primary={
                      <Typography variant="body1" fontWeight={700}>
                        {item.title}
                      </Typography>
                    }
                    secondary={
                      item.subtitle ? (
                        <Typography variant="body2" color="text.secondary">
                          {item.subtitle}
                        </Typography>
                      ) : undefined
                    }
                  />
                </ListItemButton>
              ))}
            </List>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}
