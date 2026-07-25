// containers/WorkspaceContainer/FAB.jsx
import { useState } from "react";
import {
  Stack, Fade, CircularProgress, Tooltip,
  IconButton, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Button, Box,
} from "@mui/material";
import CloudDoneIcon     from "@mui/icons-material/CloudDone";
import ErrorOutlineIcon  from "@mui/icons-material/ErrorOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import SaveIcon          from "@mui/icons-material/Save";

// ─── Constants ───────────────────────────────────────────────────────────────

const ICON_BTN = { width: 36, height: 36 };

// ─── FAB ─────────────────────────────────────────────────────────────────────

/**
 * @typedef {{
 *   key: string,
 *   label: string,
 *   icon: React.ComponentType,
 *   color?: "primary" | "success" | "warning" | "error" | "info",
 *   disabled?: boolean,
 *   onClick: () => void,
 * }} FabAction
 *
 * @param {{
 *   status: "idle" | "dirty" | "saving" | "saved" | "error",
 *   onSave?: (() => void) | null,
 *   onDelete?: (() => void) | null,
 *   actions?: FabAction[],
 * }} props
 */
export default function WorkspaceFAB({ status = "idle", onSave = null, onDelete = null, actions = [] }) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const isSaving         = status === "saving";
  const hasCustomActions = actions.length > 0;
  const showDivider      = !!onDelete && (!!onSave || hasCustomActions);
  const showMidDivider   = hasCustomActions && !!onSave;
  const hasAnyAction     = !!onDelete || !!onSave || hasCustomActions;

  if (!hasAnyAction) return null;

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: { xs: 80, md: 28 },
        right: { xs: 16, md: 28 },
        zIndex: 1200,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          px: 1.5,
          py: 0.75,
          borderRadius: "14px",
          backgroundColor: "rgba(10,10,10,0.92)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          border: "1px solid rgba(212,175,55,0.18)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.65), 0 1px 0 rgba(255,255,255,0.03) inset",
        }}
      >
 <Stack direction="row" spacing={0.5} sx={{alignItems: "center", flexShrink: 0 }}>

          {/* ── DELETE ─────────────────────────────────────────────────────── */}
          {onDelete && (
            <Tooltip title={isSaving ? "Зачекайте..." : "Видалити"} placement="top">
              <span>
                <IconButton
                  size="small"
                  disabled={isSaving}
                  onClick={() => setDeleteDialogOpen(true)}
                  sx={{
                    ...ICON_BTN,
                    color: "rgba(255,255,255,0.2)",
                    transition: "color 0.18s ease, background-color 0.18s ease",
                    "&:hover": { color: "error.main", bgcolor: "rgba(211,47,47,0.08)" },
                    "&.Mui-disabled": { color: "rgba(255,255,255,0.1)" },
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          )}

          {/* ── DIVIDER між delete і custom actions ───────────────────────── */}
          {showDivider && <Divider />}

          {/* ── CUSTOM ACTIONS ──────────────────────────────────────────────── */}
          {actions.map((action) => {
            const Icon = action.icon;
            const colorMap = {
              primary: "primary.main",
              success: "#81c784",
              warning: "warning.main",
              error:   "error.main",
              info:    "info.main",
            };
            const color = colorMap[action.color] ?? "rgba(255,255,255,0.6)";
            return (
              <Tooltip key={action.key} title={isSaving ? "Зачекайте..." : action.label} placement="top">
                <span>
                  <IconButton
                    size="small"
                    disabled={isSaving || action.disabled}
                    onClick={action.onClick}
                    sx={{
                      ...ICON_BTN,
                      color: action.disabled ? "rgba(255,255,255,0.2)" : color,
                      transition: "color 0.18s ease, background-color 0.18s ease",
                      "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
                      "&.Mui-disabled": { color: "rgba(255,255,255,0.1)" },
                    }}
                  >
                    {Icon && <Icon fontSize="small" />}
                  </IconButton>
                </span>
              </Tooltip>
            );
          })}

          {/* ── DIVIDER між custom actions і save/status ──────────────────── */}
          {showMidDivider && <Divider />}

          {/* ── SAVE / STATUS ─────────────────────────────────────────────── */}
          {!!onSave && (
            <Box sx={{ width: 36, height: 36, flexShrink: 0, position: "relative" }}>

              {/* idle/dirty → save icon */}
              <Fade in={status === "idle" || status === "dirty"} timeout={{ enter: 200, exit: 120 }}>
                <Box sx={overlay}>
                  <Tooltip title={status === "dirty" ? "Зберегти" : "Збережено"} placement="top">
                    <span>
                      <IconButton
                        size="small"
                        onClick={onSave}
                        disabled={status !== "dirty"}
                        sx={{
                          ...ICON_BTN,
                          color: status === "dirty" ? "primary.main" : "rgba(255,255,255,0.2)",
                          transition: "color 0.2s ease",
                          "&:hover": { bgcolor: "rgba(212,175,55,0.08)" },
                          "&.Mui-disabled": { color: "rgba(255,255,255,0.15)" },
                        }}
                      >
                        <SaveIcon sx={{ fontSize: "18px !important" }} />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Box>
              </Fade>

              {/* saving → spinner */}
              <Fade in={isSaving} unmountOnExit timeout={{ enter: 200, exit: 120 }}>
                <Box sx={overlay}>
                  <CircularProgress size={18} thickness={5} sx={{ color: "primary.main" }} />
                </Box>
              </Fade>

              {/* saved → green check */}
              <Fade in={status === "saved"} unmountOnExit timeout={{ enter: 250, exit: 180 }}>
                <Box sx={overlay}>
                  <Tooltip title="Збережено" placement="top">
                    <CloudDoneIcon sx={{ fontSize: 20, color: "#4caf50" }} />
                  </Tooltip>
                </Box>
              </Fade>

              {/* error → retry */}
              <Fade in={status === "error"} unmountOnExit timeout={{ enter: 200, exit: 120 }}>
                <Box sx={overlay}>
                  <Tooltip title="Помилка — натисніть, щоб повторити" placement="top">
                    <IconButton
                      size="small"
                      onClick={onSave}
                      sx={{
                        ...ICON_BTN,
                        color: "error.main",
                        "&:hover": { bgcolor: "rgba(211,47,47,0.1)" },
                      }}
                    >
                      <ErrorOutlineIcon sx={{ fontSize: "20px !important" }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Fade>

            </Box>
          )}

        </Stack>
      </Box>

      {/* ─── Confirm Delete Dialog ──────────────────────────────────────────── */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        slotProps={{
          paper: {
            sx: {
              bgcolor: "#111",
              border: "1px solid rgba(211,47,47,0.2)",
              borderRadius: "16px",
              minWidth: { xs: "88vw", sm: 380 },
            },
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "error.light", pb: 1 }}>
          Підтвердити видалення
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: "rgba(255,255,255,0.55)", fontSize: "0.9rem" }}>
            Цю дію неможливо скасувати. Всі пов'язані дані будуть видалені разом.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ color: "rgba(255,255,255,0.45)", fontWeight: 600 }}
          >
            Скасувати
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => { setDeleteDialogOpen(false); onDelete?.(); }}
            sx={{ fontWeight: 700, borderRadius: "10px" }}
          >
            Видалити
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Divider() {
  return <Box sx={{ width: "1px", height: 18, bgcolor: "rgba(255,255,255,0.08)", flexShrink: 0 }} />;
}

const overlay = {
  position: "absolute", inset: 0,
  display: "flex", alignItems: "center", justifyContent: "center",
};
