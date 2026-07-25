import { memo, useState, useEffect } from "react";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs from "dayjs";

/**
 * Мінімалістичне поле дати/часу.
 * Потребує LocalizationProvider у батьківському дереві.
 *
 * @param {{ label?: string, value: string|null, onChange: (isoString: string) => void, inputRef?: React.RefObject }} props
 */
const MinimalDateTimeField = memo(function MinimalDateTimeField({ label, value, onChange, inputRef, disabled }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (inputRef?.current) inputRef.current.openPicker = () => setOpen(true);
  }, [inputRef]);

  return (
    <DateTimePicker
      label={label}
      open={open}
      onClose={() => setOpen(false)}
      value={value ? dayjs(value) : null}
      onChange={(val) => val && onChange(val.format("YYYY-MM-DDTHH:mm"))}
      format="DD.MM.YYYY HH:mm"
      ampm={false}
      disabled={disabled}
      slotProps={{
        textField: {
          variant: "standard",
          fullWidth: true,
          inputRef,
          onClick: disabled ? undefined : () => setOpen(true),
          sx: {
            "& .MuiInputLabel-root": { color: "text.secondary", fontWeight: 500 },
            "& .MuiInput-root": { fontSize: "1rem", fontWeight: 500, py: 0.5 },
          },
        },
        field: { readOnly: true },
      }}
    />
  );
});

export default MinimalDateTimeField;
