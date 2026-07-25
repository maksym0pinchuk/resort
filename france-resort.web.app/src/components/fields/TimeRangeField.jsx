import { memo, useState, useEffect, useRef } from "react";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { Box, Button, Stack, Typography } from "@mui/material";
import dayjs from "dayjs";

const ISO_FORMAT = "YYYY-MM-DDTHH:mm";
const DISPLAY_FORMAT = "DD.MM.YYYY HH:mm";
const SHORTCUTS = [1, 2, 4, 8];

function formatDuration(startIso, endIso) {
  if (!startIso || !endIso) return null;
  const start = dayjs(startIso);
  const end = dayjs(endIso);
  const minutes = end.diff(start, "minute");
  if (minutes <= 0) return null;
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  const parts = [];
  if (days > 0) {
    const form = days === 1 ? "день" : days <= 4 ? "дні" : "днів";
    parts.push(`${days} ${form}`);
  }
  if (hours > 0) parts.push(`${hours} год`);
  if (mins > 0) parts.push(`${mins} хв`);
  return parts.join(" ");
}

function getRelativeDateHint(startIso) {
  if (!startIso) return null;
  const startDay = dayjs(startIso).startOf("day");
  const today = dayjs().startOf("day");
  const diff = startDay.diff(today, "day");
  if (diff === 0) return "сьогодні";
  if (diff === 1) return "завтра";
  if (diff === 2) return "післязавтра";
  if (diff > 2) return `через ${diff} дн.`;
  if (diff === -1) return "вчора";
  return `${Math.abs(diff)} дн. тому`;
}

const pickerSx = {
  "& .MuiInputLabel-root": { color: "text.secondary", fontWeight: 500 },
  "& .MuiInput-root": { fontSize: "1rem", fontWeight: 500, py: 0.5 },
};

const errorPickerSx = {
  "& .MuiInputLabel-root": { color: "error.main", fontWeight: 500 },
  "& .MuiInput-root": { fontSize: "1rem", fontWeight: 500, py: 0.5, color: "error.main" },
  "& .MuiInput-underline:before": { borderBottomColor: "error.main" },
};

const TimeRangeField = memo(function TimeRangeField({ value, onChange, inputRef, disabled }) {
  const [startOpen, setStartOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const startInputRef = useRef(null);

  useEffect(() => {
    if (inputRef?.current) inputRef.current.openPicker = () => setStartOpen(true);
  }, [inputRef]);

  const { start, end } = value ?? {};
  const startDayjs = start ? dayjs(start) : null;
  const endDayjs = end ? dayjs(end) : null;

  const durationText = formatDuration(start, end);
  const hint = getRelativeDateHint(start);
  const isInvalid = start && end && dayjs(end).diff(dayjs(start), "minute") <= 0;

  function handleStartChange(val) {
    if (!val) return;
    const newStart = val.format(ISO_FORMAT);
    // If end is before new start, clear end
    const newEnd = end && dayjs(end).isAfter(val) ? end : null;
    onChange(newStart, newEnd);
  }

  function handleEndChange(val) {
    if (!val) return;
    onChange(start ?? null, val.format(ISO_FORMAT));
  }

  function applyShortcut(hours) {
    if (!start) return;
    const newEnd = dayjs(start).add(hours, "hour").format(ISO_FORMAT);
    onChange(start, newEnd);
  }

  const fieldSx = isInvalid ? errorPickerSx : pickerSx;

  return (
    <Box>
 <Stack direction="row" spacing={1} sx={{alignItems: "flex-end"}}>        <Box flex={1}>
          <DateTimePicker
            label="Початок"
            open={startOpen}
            onClose={() => setStartOpen(false)}
            value={startDayjs}
            onChange={handleStartChange}
            format={DISPLAY_FORMAT}
            ampm={false}
            disabled={disabled}
            slotProps={{
              textField: {
                variant: "standard",
                fullWidth: true,
                inputRef: startInputRef,
                onClick: disabled ? undefined : () => setStartOpen(true),
                sx: fieldSx,
              },
              field: { readOnly: true },
            }}
          />
        </Box>

        <Typography sx={{ color: "text.disabled", pb: 0.75, flexShrink: 0 }}>→</Typography>

        <Box flex={1}>
          <DateTimePicker
            label="Завершення"
            open={endOpen}
            onClose={() => setEndOpen(false)}
            value={endDayjs}
            onChange={handleEndChange}
            format={DISPLAY_FORMAT}
            ampm={false}
            disabled={disabled}
            minDateTime={startDayjs ?? undefined}
            slotProps={{
              textField: {
                variant: "standard",
                fullWidth: true,
                onClick: disabled ? undefined : () => setEndOpen(true),
                sx: fieldSx,
              },
              field: { readOnly: true },
            }}
          />
        </Box>
      </Stack>

      <Stack
        direction="row"
 
        spacing={1.5}
        sx={{ mt: 2, pt: 1.5, borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        {/* Duration / error */}
        <Typography
          variant="body2"
          sx={{
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            color: isInvalid ? "error.main" : durationText ? "primary.main" : "text.disabled",
            minWidth: 80,
          }}
        >
          {isInvalid ? "Некоректний діапазон" : durationText ?? "—"}
        </Typography>

        {/* Relative hint */}
        {hint && (
          <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500, flexShrink: 0 }}>
            {hint}
          </Typography>
        )}

        <Box flex={1} />

        {/* Shortcut buttons */}
        <Stack direction="row" spacing={0.5} className="no-focus-trigger">
          {SHORTCUTS.map((hours) => (
            <Button
              key={hours}
              size="small"
              variant="outlined"
              className="no-focus-trigger"
              disabled={disabled || !start}
              onClick={() => applyShortcut(hours)}
              sx={{
                borderRadius: "100px",
                py: 0.3,
                px: 1,
                fontSize: "0.7rem",
                fontWeight: 700,
                minWidth: 0,
                lineHeight: 1.4,
                borderColor: "rgba(255,255,255,0.12)",
                color: "text.secondary",
                "&:hover": { borderColor: "primary.main", color: "primary.main" },
                "&.Mui-disabled": { borderColor: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.2)" },
              }}
            >
              +{hours}г
            </Button>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
});

export default TimeRangeField;
