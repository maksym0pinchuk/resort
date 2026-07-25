import { Fragment } from "react";
import { Box, Skeleton, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router";

/**
 * Canonical sticky breadcrumb header shared across all workspace containers.
 *
 * Modern pattern:
 *   ← Назад   Ancestor₀ / Ancestor₁ / … / CurrentPage
 *
 * The back button is always at the far left (fixed position, never moves).
 * It navigates to the immediate parent (last crumb URL), falling back to
 * browser history when there are no crumbs.
 *
 * All crumbs are rendered left-to-right in the correct hierarchical order
 * (outermost → current) as separate clickable links.
 *
 * crumbs: { label: string | null, url: string }[]
 *   Ordered outermost → innermost parent.
 *   label: null → shows a loading skeleton.
 * currentLabel: string — non-clickable current page title
 * actions?: ReactNode  — optional right-side slot (e.g. mobile cart icon)
 */
export default function WorkspacePageHeader({ crumbs, currentLabel, actions }) {
  const navigate = useNavigate();

  const lastCrumb = crumbs.length > 0 ? crumbs[crumbs.length - 1] : null;

  const sep = (
    <Typography component="span" sx={{
      fontSize: "0.65rem", color: "text.disabled", opacity: 0.3,
      userSelect: "none", lineHeight: 1, mx: 0.5,
    }}>
      /
    </Typography>
  );

  return (
    <Box sx={{
      display: "flex", alignItems: "center",
      px: 2, py: 1.25, flexShrink: 0,
      borderBottom: "1px solid rgba(255,255,255,0.06)",
    }}>

      {/* ← Back button — always at far left, navigates to immediate parent */}
      <Box
        component="button"
        onClick={() => lastCrumb ? navigate(lastCrumb.url) : navigate(-1)}
        sx={{
          display: "inline-flex", alignItems: "center", gap: 0.5,
          px: 1, py: "4px",
          border: "none", borderRadius: "6px", bgcolor: "transparent",
          color: "text.secondary", cursor: "pointer",
          fontSize: "0.75rem", fontWeight: 500, letterSpacing: "0.01em",
          whiteSpace: "nowrap", flexShrink: 0,
          transition: "background-color 0.15s, color 0.15s",
          "&:hover": {
            bgcolor: "rgba(255,255,255,0.06)",
            color: "text.primary",
            "& .crumb-arrow": { transform: "translateX(-2px)" },
          },
          "& .crumb-arrow": { transition: "transform 0.15s ease" },
        }}
      >
        <ArrowBackIcon className="crumb-arrow" sx={{ fontSize: 13 }} />
        Назад
      </Box>

      {/* Breadcrumb trail — full hierarchy, outermost → current, left to right */}
      {crumbs.map((crumb, i) => (
        <Fragment key={i}>
          {sep}
          <Box
            component="button"
            onClick={() => crumb.url && navigate(crumb.url)}
            sx={{
              display: "inline-flex", alignItems: "center",
              border: "none", bgcolor: "transparent",
              color: "text.secondary", cursor: "pointer",
              fontSize: "0.75rem", fontWeight: 500, letterSpacing: "0.01em",
              p: 0, transition: "color 0.15s",
              "&:hover": { color: "text.primary" },
            }}
          >
            {crumb.label === null
              ? <Skeleton variant="text" width={48} sx={{ bgcolor: "rgba(255,255,255,0.1)", display: "inline-block" }} />
              : crumb.label}
          </Box>
        </Fragment>
      ))}

      {/* Current page — non-clickable */}
      {currentLabel && (
        <>
          {sep}
          <Typography sx={{
            fontSize: "0.75rem", fontWeight: 500, color: "text.disabled",
            letterSpacing: "0.01em", lineHeight: 1, whiteSpace: "nowrap",
          }}>
            {currentLabel}
          </Typography>
        </>
      )}

      {/* Right-side actions */}
      {actions && (
        <Box sx={{ ml: "auto" }}>
          {actions}
        </Box>
      )}
    </Box>
  );
}
