import { TextField } from "@mui/material";

/**
 * Велике поле для редагування заголовку сторінки/елементу.
 * Зміни застосовуються одразу (onChange), без затримки по blur.
 *
 * @param {{ value: string, onChange?: (value: string) => void, placeholder?: string, readOnly?: boolean }} props
 */
export default function TitleField({ value, onChange, placeholder = "Введіть назву...", readOnly = false, fullWidth = true }) {
  return (
    <TextField
      variant="standard"
      value={value}
      onChange={readOnly ? undefined : (e) => onChange(e.target.value)}
      placeholder={readOnly ? undefined : placeholder}
      autoComplete="off"
      slotProps={{
        htmlInput: { spellCheck: false, readOnly },
        input: {
          disableUnderline: true,
          sx: {
            fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3.2rem" },
            fontWeight: 800,
            color: "text.primary",
            transition: "0.3s",
            "& input::placeholder": { opacity: 0.15 },
            "& input": { fieldSizing: "content" },
            ...(readOnly && { cursor: "default", pointerEvents: "none" }),
          },
        },
      }}
      fullWidth={fullWidth}
    />
  );
}
