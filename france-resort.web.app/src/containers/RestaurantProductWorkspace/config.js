import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import NotesIcon       from '@mui/icons-material/Notes';
import TuneIcon        from '@mui/icons-material/Tune';

import { entityWorkspaceApi } from '../../singletons.js';
import {
  restaurantProductSubtypeRegistry,
  resolveActiveAttributes,
} from '../../entity-platform/productSubtypes.js';

// ─── Subtype selector options ─────────────────────────────────────────────────
// Built once from registry — adding a new subtype requires only a registry entry.

const SUBTYPE_OPTIONS = Object.entries(restaurantProductSubtypeRegistry).map(
  ([id, def]) => ({ id, title: def.label }),
);

// ─── Attribute Resolution → WorkspaceContainer nodes ─────────────────────────

/**
 * Converts active AttributeFieldDef entries into WorkspaceContainer node DSL objects.
 *
 * Uses the Attribute Resolution Engine (resolveActiveAttributes) — no if-else logic.
 * Which fields are visible is fully determined by the registry's showIf declarations.
 *
 * @param {object | null} projection - Current loaded product DTO
 * @returns {object[]}               - WorkspaceContainer node definitions
 */
function buildAttributeNodes(projection) {
  const subtype    = projection?.subtype;
  const attributes = projection?.attributes ?? {};
  const def        = restaurantProductSubtypeRegistry[subtype];

  return resolveActiveAttributes(def, attributes).map((field, i) => {
    const base = {
      key:      `attr_${field.key}`,
      path:     `attributes.${field.key}`,
      label:    field.label,
      gridSize: 6,
      order:    50 + i,
    };

    if (field.type === 'text') {
      return { ...base, type: 'text' };
    }

    return { ...base, type: 'horizontal-select', options: field.options };
  });
}

// ─── WorkspaceConfig ──────────────────────────────────────────────────────────

/**
 * WorkspaceConfig: RestaurantProduct.
 * Route: /workspace/restaurant/product/:id
 *
 * nodes is a function(projection) → Node[] so the form rebuilds reactively:
 *   1. Subtype changes → attribute section switches to the new subtype's fields.
 *   2. Attribute value changes (e.g. alcoholType → 'wine') → dependent fields
 *      (wineColor, wineSugar) appear via showIf conditions in the registry.
 *
 * All conditional rendering is declared in the registry — zero if-else here.
 */
export const config = {
  routing: {
    paramName:   'id',
    afterDelete: '/catalog',
  },

  query: async (_, { id: productId }) =>
    entityWorkspaceApi.viewWorkspace(productId),

  caption: () => 'Продукт ресторану',
  label:   (_, p) => p?.name || 'Продукт',

  breadcrumbs: [
    { label: 'Каталог', url: '/catalog' },
  ],

  actions: {
    update: (_, payload, { id: productId }) =>
      entityWorkspaceApi.updateWorkspace(productId, payload),

    delete: (_, __, { id: productId }) =>
      entityWorkspaceApi.deleteWorkspace(productId),
  },

  nodes: (projection) => [
    // ── Core fields ───────────────────────────────────────────────────────────
    {
      type:        'title',
      key:         'name',
      path:        'name',
      placeholder: 'Назва продукту',
      order:       10,
    },
    {
      type:         'number',
      key:          'price',
      path:         'price',
      label:        'Ціна',
      icon:         AttachMoneyIcon,
      endAdornment: 'UAH',
      gridSize:     6,
      order:        20,
    },
    // ── Subtype selector ──────────────────────────────────────────────────────
    {
      type:     'horizontal-select',
      key:      'subtype',
      path:     'subtype',
      label:    'Тип продукту',
      icon:     TuneIcon,
      options:  SUBTYPE_OPTIONS,
      gridSize: 6,
      order:    25,
    },
    // ── Description ───────────────────────────────────────────────────────────
    {
      type:  'text',
      key:   'description',
      path:  'description',
      label: 'Опис',
      icon:  NotesIcon,
      order: 30,
    },
    // ── Attribute fields — fully declarative, zero if-else ────────────────────
    // resolveActiveAttributes(registry[subtype], attributes) determines visibility
    ...buildAttributeNodes(projection),
  ],
};
