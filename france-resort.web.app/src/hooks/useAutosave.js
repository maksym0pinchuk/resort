import { useCallback, useEffect, useRef } from "react";

/**
 * Encapsulates debounced autosave logic.
 *
 * Status flow:
 *   idle → dirty (on scheduleSave) → saving → saved → idle
 *                                            → error
 *
 * @param {{
 *   repository: object,
 *   updateItem: (repository: object, data: object) => Promise<object|void>,
 *   onStatusChange?: (status: "idle" | "dirty" | "saving" | "saved" | "error") => void,
 * }} options
 */
export function useAutosave({ repository, updateItem, onStatusChange = () => {} }) {
  const timerRef    = useRef(null);
  const pendingData = useRef(null);

  const flush = useCallback(() => clearTimeout(timerRef.current), []);

  const save = useCallback(
    async (data) => {
      pendingData.current = null;
      onStatusChange("saving");
      try {
        const result = await updateItem(repository, data);
        onStatusChange("saved");
        setTimeout(
          () => onStatusChange((s) => (s === "saved" ? "idle" : s)),
          2500
        );
        return result;
      } catch (err) {
        console.error("[useAutosave] save:", err);
        onStatusChange("error");
      }
    },
    [repository, updateItem, onStatusChange]
  );

  const scheduleSave = useCallback(
    (data, delay = 1500) => {
      pendingData.current = data;
      onStatusChange("dirty");
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => save(data), delay);
    },
    [save, onStatusChange]
  );

  // Manual save: flush debounce and save immediately
  const saveNow = useCallback(() => {
    if (pendingData.current == null) return;
    clearTimeout(timerRef.current);
    save(pendingData.current);
  }, [save]);

  // Flush pending save on unmount.
  useEffect(() => flush, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { save, scheduleSave, saveNow, flush };
}
