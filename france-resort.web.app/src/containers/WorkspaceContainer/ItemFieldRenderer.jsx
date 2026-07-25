import React, { useRef } from "react";
import {
  Box,
  Grid,
  Stack,
  Typography,
  Chip,
} from "@mui/material";

import SmartCard from "../../components/fields/SmartCard";
import TitleField from "../../components/fields/TitleField";
import MinimalTextField from "../../components/fields/MinimalTextField";
import MinimalDateTimeField from "../../components/fields/MinimalDateTimeField";
import TimeRangeField from "../../components/fields/TimeRangeField";
import HorizontalSelectList from "../../components/fields/HorizontalSelectList";
import ActionSummaryCard from "../../components/fields/ActionSummaryCard";
import ImageUploadField from "../../components/fields/ImageUploadField";
const getByPath = (obj, path) => path.split(".").reduce((o, k) => o?.[k], obj);

/**
 * Renders a single field defined in an ItemConfig.
 *
 * @param {{
 *   field: import("../../configs/schema").ItemField,
 *   data: object,
 *   fieldOptions: Record<string, Array>,
 *   relationSelectValues: Record<string, string|null>,
 *   onUpdate: (path: string, value: unknown) => void,
 *   onRelationSelectChange: (key: string, newId: string|null, previousId: string|null) => void,
 *   repository: object,
 *   itemId: string,
 *   navigate: Function,
 * }} props
 */
export default React.memo(function ItemFieldRenderer({
  field,
  data,
  fieldOptions,
  relationSelectValues,
  onUpdate,
  onRelationSelectChange,
  repository,
  itemId,
  navigate,
}) {
  const ref = useRef(null);
  const primarySubRef = useRef(null);

  const value = field.path ? getByPath(data, field.path) : undefined;
  const Icon = field.icon;
  const iconEl = Icon ? <Icon fontSize="small" /> : null;

  switch (field.type) {
    case "caption":
      return (
        <Typography variant="overline" sx={{ opacity: 0.45, letterSpacing: "0.12em", lineHeight: 1 }}>
          {field.format ? field.format(value) : (value || "—")}
        </Typography>
      );

    case "total-summary":
      return (
 <Stack direction="row" spacing={1} sx={{alignItems: "baseline", justifyContent: "flex-end", px: 0.5 }}>
          {field.label && (
            <Typography variant="body2" sx={{ opacity: 0.5 }}>{field.label}</Typography>
          )}
          <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
            {value != null && value !== 0
              ? `${value}${field.endAdornment ? ` ${field.endAdornment}` : ""}`
              : "—"}
          </Typography>
        </Stack>
      );

    case "heading":
      return (
        <Typography variant="h2" fontWeight={700} sx={{ lineHeight: 1.3 }}>
          {field.format ? field.format(value) : (value || "—")}
        </Typography>
      );

    case "title": {
      const statValue = field.statPath ? getByPath(data, field.statPath) : undefined;
      const statLabel = statValue != null
        ? `${statValue}${field.statAdornment ? ` ${field.statAdornment}` : ""}`
        : null;
      return (
        <Box>
          <TitleField
            value={value ?? ""}
            onChange={(v) => onUpdate(field.path, v)}
            placeholder={field.placeholder}
            readOnly={!!field.readOnly}
            fullWidth
          />
          {statLabel != null && (
            <Typography color="primary.main" sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums", fontSize: "1.5rem", lineHeight: 1.2, mt: 0.5 }}>
              {statLabel}
            </Typography>
          )}
        </Box>
      );
    }

    case "text":
      return (
        <SmartCard title={field.label} icon={iconEl} focusRef={ref}>
          <MinimalTextField
            value={value ?? ""}
            onChange={(v) => onUpdate(field.path, v)}
            inputRef={ref}
          />
        </SmartCard>
      );

    case "number":
      return (
        <SmartCard title={field.label} icon={iconEl} focusRef={field.readOnly ? null : ref}>
          <MinimalTextField
            type="number"
            value={value ?? ""}
            onChange={(v) => onUpdate(field.path, v)}
            inputRef={field.readOnly ? undefined : ref}
            disabled={!!field.readOnly}
            slotProps={
              field.endAdornment
                ? {
                    input: {
                      endAdornment: (
                        <Typography variant="body2" sx={{ opacity: 0.4, fontWeight: 600 }}>
                          {field.endAdornment}
                        </Typography>
                      ),
                    },
                  }
                : undefined
            }
          />
        </SmartCard>
      );

    case "datetime":
      return (
        <SmartCard title={field.label} icon={iconEl} focusRef={field.readOnly ? null : ref}>
          <MinimalDateTimeField
            value={value ?? null}
            onChange={(v) => onUpdate(field.path, v)}
            inputRef={field.readOnly ? undefined : ref}
            disabled={!!field.readOnly}
          />
        </SmartCard>
      );

    case "timerange": {
      const startVal = getByPath(data, field.startPath);
      const endVal = getByPath(data, field.endPath);
      return (
        <SmartCard title={field.label} icon={iconEl} focusRef={field.readOnly ? null : ref}>
          <TimeRangeField
            value={{ start: startVal ?? null, end: endVal ?? null }}
            onChange={(s, e) => {
              onUpdate(field.startPath, s);
              onUpdate(field.endPath, e);
            }}
            inputRef={field.readOnly ? undefined : ref}
            disabled={!!field.readOnly}
          />
        </SmartCard>
      );
    }

    case "group": {
      const [firstSub, ...restSubs] = field.fields;
      return (
        <SmartCard title={field.label} icon={iconEl} focusRef={primarySubRef}>
          <Stack spacing={3}>
            <MinimalTextField
              label={firstSub.label}
              value={getByPath(data, firstSub.path) ?? ""}
              onChange={(v) => onUpdate(firstSub.path, v)}
              inputRef={primarySubRef}
            />
            {restSubs.length > 0 && (
              <Grid container spacing={2}>
                {restSubs.map((sub) => (
                  <Grid key={sub.path} size={sub.gridSize ?? 6}>
                    <MinimalTextField
                      label={sub.label}
                      value={getByPath(data, sub.path) ?? ""}
                      onChange={(v) => onUpdate(sub.path, v)}
                      type={sub.type ?? "text"}
                      inputMode={sub.type === "tel" ? "tel" : sub.type === "email" ? "email" : undefined}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </Stack>
        </SmartCard>
      );
    }

    case "horizontal-select": {
      const options = typeof field.options === "function"
        ? field.options(data)
        : (field.options ?? fieldOptions[field.key] ?? []);
      return (
        <SmartCard title={field.label} icon={iconEl} noPadding>
          <HorizontalSelectList
            options={options}
            value={value ?? null}
            onChange={(v) => onUpdate(field.path, v)}
          />
        </SmartCard>
      );
    }

    case "relation-select": {
      const options = field.options ?? fieldOptions[field.key] ?? [];
      const currentId = relationSelectValues[field.key] ?? null;
      return (
        <SmartCard title={field.label} icon={iconEl} noPadding>
          <HorizontalSelectList
            options={options}
            value={currentId}
            onChange={async (newId) => {
              onRelationSelectChange(field.key, newId, currentId);
              try {
                await field.onChange(repository, itemId, newId);
              } catch (err) {
                console.error(`[ItemFieldRenderer] relation-select onChange(${field.key}):`, err);
                onRelationSelectChange(field.key, currentId, newId);
              }
            }}
          />
        </SmartCard>
      );
    }

    case "action-summary":
      return (
        <ActionSummaryCard
          icon={iconEl}
          title={field.label}
          summary={
            field.getSummary
              ? field.getSummary(data)
              : field.summaryPath
              ? getByPath(data, field.summaryPath)
              : undefined
          }
          onClick={() => field.onAction?.(navigate, itemId)}
        />
      );

    case "price-with-unit": {
      const priceVal = getByPath(data, field.pricePath);
      const unitVal = getByPath(data, field.unitPath);
      const unitOptions = typeof field.unitOptions === "function"
        ? field.unitOptions(data)
        : (field.unitOptions ?? []);
      return (
        <SmartCard title={field.label} icon={iconEl} focusRef={ref}>
          <MinimalTextField
            type="number"
            value={priceVal ?? ""}
            onChange={(v) => onUpdate(field.pricePath, v)}
            inputRef={ref}
            slotProps={
              field.endAdornment
                ? {
                    input: {
                      endAdornment: (
                        <Typography variant="body2" sx={{ opacity: 0.4, fontWeight: 600 }}>
                          {field.endAdornment}
                        </Typography>
                      ),
                    },
                  }
                : undefined
            }
          />
          <Box sx={{ mt: 2.5, mx: -3, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <HorizontalSelectList
              options={unitOptions}
              value={unitVal ?? null}
              onChange={(v) => onUpdate(field.unitPath, v)}
            />
          </Box>
        </SmartCard>
      );
    }

    case "image-upload":
      return (
        <SmartCard title={field.label} icon={iconEl} noPadding>
          <Box sx={{ p: 1.5, pt: 0 }}>
            <ImageUploadField
              value={value ?? null}
              onChange={(path) => onUpdate(field.path, path)}
              itemId={itemId}
              uploadFolder={field.uploadFolder ?? "uploads"}
            />
          </Box>
        </SmartCard>
      );

    case "meta": {
      const chips = (field.items ?? [])
        .map(item => ({ label: item.getValue(data), icon: item.icon }))
        .filter(c => c.label != null && c.label !== "");
      if (!chips.length) return null;
      return (
 <Stack direction="row" gap={1} sx={{flexWrap: "wrap", px: 0.5 }}>
          {chips.map((chip, i) => {
            const ChipIcon = chip.icon;
            return (
              <Chip
                key={i}
                size="small"
                label={chip.label}
                icon={ChipIcon ? <ChipIcon sx={{ fontSize: "14px !important" }} /> : undefined}
                sx={{
                  bgcolor: "rgba(212,175,55,0.08)",
                  color: "text.secondary",
                  border: "1px solid rgba(212,175,55,0.18)",
                  fontWeight: 500,
                  fontSize: "0.75rem",
                  height: 26,
                  "& .MuiChip-icon": { color: "primary.main", opacity: 0.7 },
                }}
              />
            );
          })}
        </Stack>
      );
    }

    default:
      return null;
  }
});
