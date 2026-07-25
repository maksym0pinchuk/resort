import { Action, Frame, NavigationItem } from '../../../platform/frame/index.js';

const DEFAULT_NAVIGATION_CONFIG = Object.freeze({
  brandRouteId: 'home',
  slots: Object.freeze({
    primary: Object.freeze([]),
    account: Object.freeze([]),
  }),
  facets: Object.freeze([]),
  utility: Object.freeze([]),
});

function isActiveAncestor(path, activePath) {
  return activePath === path || activePath.startsWith(path + '/');
}

function createRouteAction(action, index) {
  return new Action({
    id: action.id,
    labelKey: action.labelKey ?? `actions.${action.id}`,
    placement: index === 0 ? 'primary' : 'secondary',
    variant: index === 0 ? 'primary' : 'default',
    meta: action.meta ?? {},
  }).toJSON();
}

function createFacet(spec) {
  return Object.freeze({
    id: spec.id,
    labelKey: spec.labelKey ?? `facets.${spec.id}`,
    type: spec.type ?? 'choice',
    options: Object.freeze([...(spec.options ?? [])]),
    meta: Object.freeze({ ...(spec.meta ?? {}) }),
  });
}

function createUtilityAction(spec, { locale, user }) {
  if (spec.when === 'authenticated' && !user) return null;
  if (spec.when === 'guest' && user) return null;

  return new Action({
    id: spec.id,
    labelKey: spec.labelKey,
    placement: spec.placement ?? 'navigation',
    variant: spec.variant ?? 'default',
    meta: {
      ...(spec.meta ?? {}),
      ...(spec.id === 'locale.switch' ? { locale } : {}),
    },
  }).toJSON();
}

// Applies active state recursively to pre-built items (from dynamicSections).
function applyActive(item, activePath) {
  return {
    ...item,
    active: isActiveAncestor(item.path, activePath),
    children: (item.children ?? []).map((c) => applyActive(c, activePath)),
  };
}

function buildNavTree(entries, routeMap, activePath, dynamicSections) {
  return entries.map((entry) => {
    const id = typeof entry === 'string' ? entry : entry.id;
    const route = routeMap.get(id);
    const configChildren = typeof entry === 'object' ? (entry.children ?? []) : [];

    if (!route && !configChildren.length) return null;

    const dynamicChildren = (dynamicSections.get(id) ?? []).map((item) => applyActive(item, activePath));
    const children = [
      ...buildNavTree(configChildren, routeMap, activePath, dynamicSections),
      ...dynamicChildren,
    ];

    if (!route) {
      return new NavigationItem({
        id,
        path: null,
        labelKey: (typeof entry === 'object' ? entry.labelKey : null) ?? `navigation.${id}`,
        active: children.some((c) => c.active),
        meta: typeof entry === 'object' ? (entry.meta ?? {}) : {},
        children,
      }).toJSON();
    }

    return new NavigationItem({
      id: route.id,
      path: route.path,
      labelKey: route.meta?.breadcrumb ?? route.labelKey ?? null,
      active: isActiveAncestor(route.path, activePath),
      meta: route.meta ?? {},
      children,
    }).toJSON();
  }).filter(Boolean);
}

function createNavigationItem(route, activePath) {
  return new NavigationItem({
    id: route.id,
    path: route.path,
    labelKey: route.meta?.breadcrumb ?? route.labelKey ?? null,
    active: isActiveAncestor(route.path, activePath),
    meta: route.meta ?? {},
  }).toJSON();
}

export default function resolveFrame({
  activePath = '/',
  currentRoute = null,
  dynamicSections = new Map(),
  locale = null,
  navigationConfig = DEFAULT_NAVIGATION_CONFIG,
  publishEvent = () => {},
  routeSet,
} = {}) {
  try {
    const routes = routeSet?.routes ?? [];
    const user = routeSet?.viewer?.user ?? null;
    const routeMap = new Map(routes.map((r) => [r.id, r]));
    const slots = navigationConfig.slots ?? DEFAULT_NAVIGATION_CONFIG.slots;
    const loginRoute = routes.find((route) => route.id === 'login') ?? null;
    const brandRoute = routes.find((route) => route.id === navigationConfig.brandRouteId) ?? null;
    const routeActions = (currentRoute?.actions ?? []).map(createRouteAction);
    const utility = (navigationConfig.utility ?? [])
      .map((spec) => createUtilityAction(spec, { locale, user }))
      .filter(Boolean);

    const account = user
      ? buildNavTree(slots.account ?? [], routeMap, activePath, dynamicSections)
      : loginRoute
        ? [createNavigationItem(loginRoute, activePath)]
        : [];

    const frame = new Frame({
      navigation: {
        brand: {
          id: navigationConfig.brandRouteId ?? 'home',
          path: brandRoute?.path ?? '/',
          labelKey: 'app.brand',
          active: isActiveAncestor('/', activePath),
        },
        slots: {
          primary: buildNavTree(slots.primary ?? [], routeMap, activePath, dynamicSections),
          account,
        },
        breadcrumbs: currentRoute ? [createNavigationItem(currentRoute, activePath)] : [],
        facets: Object.freeze((navigationConfig.facets ?? []).map(createFacet)),
        utility,
        user,
      },
      header: {
        eyebrowKey: 'router.eyebrow',
        titleKey: currentRoute?.labelKey ?? 'routes.home',
        routeId: currentRoute?.id ?? 'home',
      },
      actions: {
        primary: routeActions.filter((a) => a.placement === 'primary'),
        secondary: routeActions.filter((a) => a.placement === 'secondary'),
        floating: routeActions.filter((a) => a.placement === 'primary'),
        utility: [],
      },
      feedback: { placement: 'viewport-end' },
    }).toJSON();

    publishEvent('frame.resolved', { frame });

    return frame;
  } catch (error) {
    publishEvent('frame.failed', {
      error: {
        message: error?.message ?? 'Frame resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}
