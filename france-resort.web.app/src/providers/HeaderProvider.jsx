import { createContext, useContext, useState, useCallback } from "react";

const HeaderContext = createContext();

export function HeaderProvider({ children }) {
  const [headerData, setHeaderData] = useState({
    title: "",
    status: "idle",
    onSave: null,
    // ─── Create ─────────────────────────────────────────────────────────────
    createAction: null,    // { label, icon, onAction: () => Promise<void> } | null
    // ─── Publish ────────────────────────────────────────────────────────────
    publishState: null,    // "draft" | "published" | null (null = feature disabled)
    onPublish: null,
    onUnpublish: null,
    publishLoading: false,
    // ─── Delete ─────────────────────────────────────────────────────────────
    onDelete: null,        // () => void — відкриває confirm dialog у контейнері
    // ─── Share ──────────────────────────────────────────────────────────────
    shareUrl: null,        // string | null — публічний URL для поділитись
    // ─── Titles cache ───────────────────────────────────────────────────────
    // Зберігається між навігаціями — дозволяє parent breadcrumbs показувати
    // правильну назву навіть коли поточна сторінка інша сутність.
    titles: {},            // Record<itemId, string>
  });

  const setHeader = useCallback((data) => {
    setHeaderData((prev) => ({ ...prev, ...data }));
  }, []);

  // Зберігає title для конкретного itemId. НЕ перетирає titles при reset.
  const cacheTitle = useCallback((id, title) => {
    if (!id || !title) return;
    setHeaderData((prev) => {
      if (prev.titles[id] === title) return prev;
      return { ...prev, titles: { ...prev.titles, [id]: title } };
    });
  }, []);

  // Скидає операційний стан, але зберігає titles cache між навігаціями.
  const resetHeader = useCallback(() => {
    setHeaderData((prev) => ({
      ...prev,
      title: "",
      status: "idle",
      onSave: null,
      createAction: null,
      publishState: null,
      onPublish: null,
      onUnpublish: null,
      publishLoading: false,
      onDelete: null,
      shareUrl: null,
      // titles: навмисно зберігається
    }));
  }, []);

  return (
    <HeaderContext.Provider value={{ ...headerData, setHeader, resetHeader, cacheTitle }}>
      {children}
    </HeaderContext.Provider>
  );
}

export const useHeader = () => useContext(HeaderContext);
