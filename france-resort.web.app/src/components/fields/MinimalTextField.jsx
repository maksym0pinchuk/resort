import { TextField } from "@mui/material";
import { memo, useState, useEffect } from "react";

function formatPhone(raw) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("0"))
    return `+38 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
  if (digits.length === 12 && digits.startsWith("380"))
    return `+38 (0${digits.slice(3, 5)}) ${digits.slice(5, 8)}-${digits.slice(8, 10)}-${digits.slice(10, 12)}`;
  return raw;
}

function formatEmail(raw) {
  return raw.trim().toLowerCase();
}

/**
 * Мінімалістичне текстове / числове поле з автосейвом по blur.
 *
 * @param {{ label?: string, value: string|number, onChange: (value: string) => void, type?: string, inputRef?: React.RefObject }} props
 */
const MinimalTextField = memo(function MinimalTextField({ label, value, onChange, type = "text", inputRef, ...props }) {
  const [localValue, setLocalValue] = useState(value ?? "");

  useEffect(() => { setLocalValue(value ?? ""); }, [value]);

  const formatter = type === "tel" ? formatPhone : type === "email" ? formatEmail : null;

  const handleChange = (e) => {
    const val = e.target.value;
    setLocalValue(val);
    onChange(val);
  };

  const handleBlur = () => {
    const formatted = formatter ? formatter(localValue) : localValue;
    setLocalValue(formatted);
    if (formatted !== localValue) onChange(formatted);
  };

  return (
    <TextField
      label={label}
      type={type}
      value={localValue}
      inputRef={inputRef}
      onChange={handleChange}
      onBlur={handleBlur}
      onFocus={(e) => e.target.select()}
      variant="standard"
      fullWidth
      slotProps={{ inputLabel: { shrink: true } }}
      sx={{
        "& .MuiInputLabel-root": { color: "text.secondary", fontWeight: 500, fontSize: "0.8125rem" },
        "& .MuiInput-root": {
          fontSize: "1rem", fontWeight: 500, py: 0.5,
          "&::before": { borderBottomColor: "rgba(255, 255, 255, 0.12)", transition: "border-color 0.2s ease" },
          "&::after": { borderBottomColor: "primary.main" },
        },
      }}
      {...props}
    />
  );
});

export default MinimalTextField;
