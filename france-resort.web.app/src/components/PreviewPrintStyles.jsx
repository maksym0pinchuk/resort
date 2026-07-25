// components/PreviewPrintStyles.jsx
import { GlobalStyles } from "@mui/material";

const G = "#8B6914"; // dark gold — readable on white paper

/**
 * Ін'єктує @media print стилі для сторінок публічного перегляду.
 * Переключає темну тему на білу без зміни компонентів.
 *
 * Класи-маркери:
 *   .preview-root        — кореневий контейнер сторінки
 *   .preview-card        — картки підрозділів (локація, меню, персонал)
 *   .preview-contact-card — картки контактів
 *   .preview-meta-chip   — чіп з датою/часом/гостями
 *   .preview-order-chip  — чіп типу замовлення в шапці
 *   .preview-price       — елементи з основним золотим кольором
 *   .preview-service     — секція послуги (page-break-inside: avoid)
 *   .preview-menu-header — розділювач заголовків колонок меню
 *   .no-print            — елементи що приховуються при друці
 */
export default function PreviewPrintStyles() {
  return (
    <GlobalStyles
      styles={`
        @page {
          margin: 16mm 14mm;
        }

        @media print {
          html, body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .no-print {
            display: none !important;
          }

          /* ── Кореневий контейнер ────────────────────────────── */
          .preview-root {
            background: #ffffff !important;
            color: #1a1a1a !important;
            min-height: auto !important;
          }

          /* Скидаємо всі темні фони */
          .preview-root * {
            background-color: transparent !important;
            box-shadow: none !important;
          }

          /* ── Базовий колір тексту → щоб opacity-варіанти працювали ─ */
          .preview-root {
            color: #1a1a1a !important;
          }

          /* ── Розділювачі ────────────────────────────────────── */
          .preview-root hr {
            border-color: #e0e0e0 !important;
          }

          /* ── Картки ─────────────────────────────────────────── */
          .preview-card,
          .preview-contact-card {
            background-color: #f8f8f8 !important;
            border: 1px solid #e2e2e2 !important;
            border-radius: 6px !important;
          }

          /* ── Мета-чіп (дата, час, гості) ────────────────────── */
          .preview-meta-chip {
            background-color: #f4f4f4 !important;
            border: 1px solid #ddd !important;
            border-radius: 20px !important;
          }

          /* ── Чіп типу в шапці ───────────────────────────────── */
          .preview-order-chip {
            background-color: #faf2dc !important;
            border: 1px solid ${G}55 !important;
            border-radius: 16px !important;
          }
          .preview-order-chip * {
            color: ${G} !important;
          }

          /* ── Золотий колір для цін та акцентів ──────────────── */
          .preview-root .preview-price {
            color: ${G} !important;
          }

          /* ── Іконка-акцент у картці ──────────────────────────── */
          .preview-root .preview-icon-accent {
            color: ${G} !important;
            opacity: 1 !important;
          }

          /* ── Заголовок колонок меню ──────────────────────────── */
          .preview-menu-header {
            border-bottom: 1px solid #d0d0d0 !important;
          }

          /* ── Рядок позиції меню ──────────────────────────────── */
          .preview-menu-row {
            border-bottom: 1px solid #ebebeb !important;
          }

          /* ── Секція послуги — не розривати між сторінками ────── */
          .preview-service {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          /* ── Нотатки ─────────────────────────────────────────── */
          .preview-notes * {
            color: #555 !important;
            opacity: 1 !important;
          }
        }
      `}
    />
  );
}
