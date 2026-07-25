import { Typography, ToggleButtonGroup, ToggleButton } from "@mui/material";

/**
 * Pill-style segmented control для вибору одного значення з набору опцій.
 *
 * @param {{
 *   options: Array<{ id: string, title: string, subtitle?: string }>,
 *   value: string|null,
 *   onChange: (id: string) => void
 * }} props
 */
export default function HorizontalSelectList({ options, value, onChange }) {
  return (
    <ToggleButtonGroup
      exclusive
      value={value}
      onChange={(_, v) => { if (v !== null) onChange(v); }}
      className="no-focus-trigger"
      sx={{
        p: 1.5,
        display: "flex",
        flexWrap: "wrap",
        gap: 1,
        "& .MuiToggleButtonGroup-grouped": {
          border: "none !important",
          borderRadius: "100px !important",
          margin: 0,
        },
      }}
    >
      {options.map((opt) => (
        <ToggleButton
          key={opt.id}
          value={opt.id}
          disableRipple
          sx={{
            px: 2.5,
            py: 0.75,
            borderRadius: "100px !important",
            fontWeight: 600,
            fontSize: "0.875rem",
            lineHeight: 1.4,
            color: "text.secondary",
            border: "1px solid rgba(255,255,255,0.08) !important",
            textTransform: "none",
            transition: "all 0.15s ease",
            "&.Mui-selected": {
              bgcolor: "primary.main",
              color: "#1a1208",
              borderColor: "primary.main !important",
              "&:hover": {
                bgcolor: "primary.light",
              },
            },
            "&:hover": {
              bgcolor: "rgba(255,255,255,0.06)",
              color: "text.primary",
            },
          }}
        >
          {opt.title}
          {opt.subtitle && (
            <Typography
              component="span"
              variant="caption"
              sx={{ ml: 0.75, opacity: 0.65, fontWeight: 400 }}
            >
              {opt.subtitle}
            </Typography>
          )}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
