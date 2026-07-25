import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import {
  Box,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import WorkspacePageHeader from "../../components/WorkspacePageHeader";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import "dayjs/locale/uk";
import dayjs from "dayjs";

import { useRepository } from "../../hooks/useRepository";
import { useAutosave }   from "../../hooks/useAutosave";
import ItemFieldRenderer from "./ItemFieldRenderer";
import RelationSection   from "./RelationSection";
import CatalogSelectorContainer from "../CatalogSelectorContainer";
import WorkspaceFAB from "./FAB";

dayjs.locale("uk");

// ─── Helpers ──────────────────────────────────────────────────────────────────

function setAtPath(obj, path, value) {
  const copy = structuredClone(obj);
  const keys = path.split(".");
  let node = copy;
  for (let i = 0; i < keys.length - 1; i++) {
    if (node[keys[i]] == null) node[keys[i]] = {};
    node = node[keys[i]];
  }
  node[keys[keys.length - 1]] = value;
  return copy;
}

// The set of node types that the DSL reserves for structural roles.
// Anything else is treated as a field component type (e.g. "title", "number").
const STRUCTURAL_TYPES = new Set(["object", "collection"]);

// ─── CollectionNode ───────────────────────────────────────────────────────────
//
// Renders a node of type "collection": card list with optional picker and navigate.
// Receives projection[node.path] as list. Mutations call onRefresh().

function CollectionNode({ node, list: rawList, data, params, repository, onRefresh, onNavigate }) {
  const list = node.filterItem ? rawList.filter(node.filterItem) : rawList;
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleDelete = useCallback(async (id) => {
    if (!node.actions?.delete) return;
    try {
      await node.actions.delete({ repository }, id, params);
      onRefresh();
    } catch (err) {
      console.error(`[CollectionNode] delete(${node.key}):`, err);
    }
  }, [node, repository, params, onRefresh]);

  const handlePickerSelect = useCallback(async (raw) => {
    setPickerOpen(false);
    if (!node.picker?.createFromPicker) return;
    try {
      const result = await node.picker.createFromPicker({ repository }, raw, params);
      if (node.navigate?.getUrl && result) {
        onNavigate(node.navigate.getUrl(result, params));
      } else {
        onRefresh();
      }
    } catch (err) {
      console.error(`[CollectionNode] pickerCreate(${node.key}):`, err);
    }
  }, [node, repository, params, onRefresh, onNavigate]);

  const handleItemClick = useCallback((item) => {
    if (node.navigate?.getUrl) onNavigate(node.navigate.getUrl(item, params));
  }, [node, params, onNavigate]);

  // openWorkspace: (params) => url — alternative to picker; the create button
  // navigates to a dedicated workspace instead of opening an inline picker.
  const handleOpenWorkspace = useCallback(() => {
    if (node.openWorkspace) onNavigate(node.openWorkspace(params));
  }, [node, params, onNavigate]);

  const syntheticRelation = {
    key:            node.key,
    label:          node.label,
    layout:         node.layout,
    createLabel:    node.openWorkspaceLabel ?? node.createLabel,
    mapToCardProps: node.mapToCardProps,
    getTimeLabel:   node.getTimeLabel,
    sortByTime:     node.sortByTime,
    getSummary:     node.getSummary,
    getTotalStat:   node.getTotalStat,
    maxItems:       node.maxItems,
    columns:        node.columns,
    mapToRowData:   node.mapToRowData,
    getSubStats:    node.getSubStats,
  };

  const onCreateHandler = node.picker
    ? () => setPickerOpen(true)
    : (node.openWorkspace ? handleOpenWorkspace : undefined);

  return (
    <>
      <RelationSection
        relation={syntheticRelation}
        list={list ?? []}
        isLoading={false}
        data={data ?? {}}
        repository={repository}
        onListChange={() => {}}
        onCreate={onCreateHandler}
        onItemClick={node.navigate?.getUrl ? handleItemClick : undefined}
        onDelete={node.actions?.delete ? (item) => handleDelete(item.id) : undefined}
      />
      {node.picker && (
        <CatalogSelectorContainer
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          title={node.picker.title}
          repository={repository}
          picker={node.picker}
          onSelect={handlePickerSelect}
          excludeIds={[]}
        />
      )}
    </>
  );
}

// ─── WorkspaceContainer ───────────────────────────────────────────────────────
//
// Config-driven workspace engine. Supports two modes:
//
//   Node mode (config.nodes present):
//     - Single config.query(deps, ctx) → projection.
//     - Nodes are a flat DSL over the projection:
//         field types ("title", "number", "text", …) → ItemFieldRenderer
//         "object"     → ItemFieldRenderer with type="group" (sub-fields)
//         "collection" → CollectionNode
//     - All editable field/object nodes share a workspace-level autosave
//       via config.actions.update(deps, payload, ctx).
//     - Collection mutations call loadProjection() to refresh.
//     - Action signatures everywhere: (deps, payload, ctx).
//
//   Legacy mode (config.sections present):
//     - Each section.query(repository, params) is called independently.
//     - Action signatures: (repository, payload, params).

export default function WorkspaceContainer({ config }) {
  const urlParams  = useParams();
  const navigate_  = useNavigate();
  const repository = useRepository();

  // nodes can be a static array OR a function (projection) => Node[] for dynamic forms
  const isNodeMode = Array.isArray(config.nodes) || typeof config.nodes === 'function';

  // contextFromProjection allows workspace configs to expose parent-entity IDs
  // (e.g. eventId, segmentId) from the loaded projection into the params object,
  // so callbacks (delete, breadcrumbs, navigate) can use them without needing
  // those IDs encoded in the URL.
  const [projectionContext, setProjectionContext] = useState({});

  const params    = { ...urlParams, ...projectionContext, bookingId: urlParams[config.routing.paramName] };
  const paramsKey = JSON.stringify(urlParams);

  // ── Projection state (node mode) ───────────────────────────────────────────

  const [projection, setProjection] = useState(null);
  const [projLoading, setProjLoading] = useState(isNodeMode);

  const loadProjection = useCallback(() => {
    setProjLoading(true);
    config.query({ repository }, params)
      .then(data => {
        setProjection(data);
        setProjLoading(false);
        if (config.routing.contextFromProjection) {
          setProjectionContext(config.routing.contextFromProjection(data) ?? {});
        }
      })
      .catch(err => { console.error("[WorkspaceContainer] config.query:", err); setProjLoading(false); });
  }, [repository, paramsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Legacy section states ──────────────────────────────────────────────────

  const [sectionStates, setSectionStates] = useState({});

  // ── Loading effect ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (isNodeMode) {
      setProjection(null);
      loadProjection();
      return;
    }
    const initial = Object.fromEntries((config.sections ?? []).map(s => [s.key, { data: null, loading: true }]));
    setSectionStates(initial);
    let cancelled = false;
    (config.sections ?? []).forEach(section => {
      section.query(repository, params)
        .then(data => { if (!cancelled) setSectionStates(prev => ({ ...prev, [section.key]: { data, loading: false } })); })
        .catch(err => console.error(`[WorkspaceContainer] section.query(${section.key}):`, err));
    });
    return () => { cancelled = true; };
  }, [paramsKey, repository]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Workspace-level autosave (node mode) ───────────────────────────────────
  //
  // Shared by all editable field/object nodes. Each field update patches the
  // projection and schedules a save. The save fires config.actions.update with
  // the full current projection as payload; the use case picks what it needs.

  const updateWorkspaceItem = useCallback(
    (repo, dto) => config.actions?.update?.({ repository: repo }, dto, params),
    [config.actions, params] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const { scheduleSave, saveNow, flush } = useAutosave({
    repository,
    updateItem: isNodeMode ? updateWorkspaceItem : null,
    onStatusChange: setSaveStatus_,
  });

  // Lifted save-status setter — defined before useAutosave call via ref trick.
  const saveStatusSetterRef = useRef(null);
  function setSaveStatus_(s) { saveStatusSetterRef.current?.(s); }

  const [saveStatus, setSaveStatus] = useState("idle");
  useEffect(() => { saveStatusSetterRef.current = setSaveStatus; }, []);

  const saveNowRef = useRef(null);
  useEffect(() => { saveNowRef.current = saveNow; }, [saveNow]);

  // ── Field update handler (node mode) ──────────────────────────────────────

  const handleNodeFieldUpdate = useCallback((path, value) => {
    setProjection(prev => {
      if (!prev) return prev;
      const next = setAtPath(prev, path, value);
      scheduleSave(next);
      return next;
    });
  }, [scheduleSave]);

  // ── Legacy section data updater (optimistic) ──────────────────────────────

  const updateLegacySection = useCallback((sectionKey, updater) => {
    setSectionStates(prev => ({
      ...prev,
      [sectionKey]: { ...prev[sectionKey], data: updater(prev[sectionKey]?.data) },
    }));
  }, []);

  // ── Navigation ─────────────────────────────────────────────────────────────

  const handleNavigate = useCallback((url) => navigate_(url), [navigate_]);

  // ── Breadcrumbs ────────────────────────────────────────────────────────────

  const crumbs = config.breadcrumbs ?? [];
  const [crumbLabels, setCrumbLabels] = useState({});
  // Reset stale crumb labels on navigation
  useEffect(() => { setCrumbLabels({}); }, [paramsKey]);

  useEffect(() => {
    const queryCrumbs = crumbs.map((c, i) => ({ crumb: c, i })).filter(({ crumb }) => crumb.labelQuery);
    if (!queryCrumbs.length) return;
    // If this workspace uses contextFromProjection, wait until context is available
    // (i.e. the projection has loaded and populated projectionContext) before querying.
    if (config.routing.contextFromProjection && Object.keys(projectionContext).length === 0) return;
    let cancelled = false;
    queryCrumbs.forEach(({ crumb, i }) => {
      crumb.labelQuery(repository, params)
        .then(label => { if (!cancelled) setCrumbLabels(prev => ({ ...prev, [i]: label })); })
        .catch(() => {});
    });
    return () => { cancelled = true; };
  }, [paramsKey, projectionContext, repository]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Resolved labels ────────────────────────────────────────────────────────

  const labelCtx = isNodeMode ? projection : sectionStates;
  const resolvedPageLabel = typeof config.label === "function" ? config.label(params, labelCtx) : config.label;
  const resolvedCaption   = typeof config.caption === "function" ? config.caption(params, labelCtx) : config.caption;

  // ── Resolved crumbs for WorkspacePageHeader ───────────────────────────────

  const resolvedCrumbs = useMemo(() => crumbs.map((crumb, i) => ({
    label: crumb.labelQuery
      ? (crumbLabels[i] ?? null)
      : typeof crumb.label === "function" ? crumb.label(params) : crumb.label,
    url: typeof crumb.url === "function" ? crumb.url(params) : crumb.url,
  })), [crumbs, crumbLabels, params]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── FAB actions ────────────────────────────────────────────────────────────

  const fabActions = useMemo(() => {
    const items     = config.actions?.items ?? [];
    const hiddenCtx = isNodeMode ? projection : sectionStates;
    return items
      .filter(item => !item.hidden?.(hiddenCtx, params))
      .map(item => ({
        key:      item.key,
        label:    item.label,
        icon:     item.icon,
        color:    item.color,
        disabled: item.disabled?.(hiddenCtx, params) ?? false,
        onClick:  async () => {
          saveNowRef.current?.();
          try {
            if (isNodeMode) {
              await item.execute({ repository }, null, params);
              loadProjection();
            } else {
              await item.execute(repository, params);
              setSectionStates(prev =>
                Object.fromEntries(Object.keys(prev).map(k => [k, { ...prev[k], loading: true }]))
              );
              (config.sections ?? []).forEach(s => {
                s.query(repository, params)
                  .then(data => setSectionStates(prev => ({ ...prev, [s.key]: { data, loading: false } })))
                  .catch(err => console.error(`[WorkspaceContainer] refetch(${s.key}):`, err));
              });
            }
          } catch (err) {
            console.error(`[WorkspaceContainer] action(${item.key}):`, err);
          }
        },
      }));
  }, [config, isNodeMode, projection, sectionStates, params, repository, loadProjection]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Delete ─────────────────────────────────────────────────────────────────

  const handleDelete = useCallback(async () => {
    if (!config.actions?.delete) return;
    if (isNodeMode) {
      await config.actions.delete({ repository }, null, params);
    } else {
      await config.actions.delete(repository, params);
    }
    const after = typeof config.routing.afterDelete === "function"
      ? config.routing.afterDelete(params)
      : config.routing.afterDelete;
    if (after) navigate_(after);
  }, [repository, paramsKey, navigate_, isNodeMode]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Node rendering (node mode) ─────────────────────────────────────────────

  const renderNode = useCallback((node) => {
    const isLoading = projLoading && !projection;

    if (node.type === "collection") {
      return (
        <Grid key={node.key} size={12}>
          {isLoading
            ? <Skeleton variant="rounded" height={100} sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "16px" }} />
            : <CollectionNode
                node={node}
                list={projection?.[node.path] ?? []}
                data={projection}
                params={params}
                repository={repository}
                onRefresh={loadProjection}
                onNavigate={handleNavigate}
              />
          }
        </Grid>
      );
    }

    // Field types and "object" (group) — all rendered via ItemFieldRenderer.
    // "object" maps to "group" in ItemFieldRenderer's type system.
    const fieldDef = node.type === "object"
      ? { ...node, type: "group" }
      : node;

    return (
      <Grid key={node.key} size={node.gridSize ?? 12}>
        {isLoading
          ? <Skeleton variant="rounded" height={node.type === "object" ? 100 : 48}
              sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "12px" }} />
          : <>
              {node.type === "title" && resolvedCaption && (
                <Typography variant="overline" sx={{ display: "block", mb: 0.5, opacity: 0.35, lineHeight: 1.2, letterSpacing: "0.1em" }}>
                  {resolvedCaption}
                </Typography>
              )}
              <ItemFieldRenderer
                field={fieldDef}
                data={projection ?? {}}
                fieldOptions={{}}
                relationSelectValues={{}}
                onUpdate={handleNodeFieldUpdate}
                onRelationSelectChange={() => {}}
                repository={repository}
                itemId={params[config.routing.paramName]}
                navigate={navigate_}
              />
            </>
        }
      </Grid>
    );
  }, [projection, projLoading, params, repository, loadProjection, handleNavigate, handleNodeFieldUpdate, navigate_, config.routing.paramName]);

  // ── Render ─────────────────────────────────────────────────────────────────

  // Resolve nodes: static array or function(projection) for dynamic forms
  const resolvedNodes = isNodeMode
    ? (typeof config.nodes === 'function' ? (config.nodes(projection) ?? []) : config.nodes)
    : [];
  const sortedNodes = [...resolvedNodes].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="uk">
      <Box sx={{ maxWidth: 1200, mx: "auto", width: "100%" }}>

        <WorkspacePageHeader crumbs={resolvedCrumbs} currentLabel={resolvedPageLabel} />

        <Box sx={{ pt: 3, pb: 4 }}>
          {isNodeMode ? (
            <Grid container spacing={{ xs: 2, md: 3 }}>
              {sortedNodes.map(renderNode)}
            </Grid>
          ) : (
            <Stack spacing={{ xs: 3, md: 4 }}>
              {(config.sections ?? []).map(section => {
                const { data, loading } = sectionStates[section.key] ?? { data: null, loading: true };
                if (loading && !data) {
                  return <Skeleton key={section.key} variant="rounded" height={140}
                    sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "16px" }} />;
                }
                if (section.fields) {
                  return (
                    <LegacySectionView
                      key={section.key}
                      section={section}
                      data={data}
                      setData={updater => updateLegacySection(section.key, updater)}
                      params={params}
                      repository={repository}
                      navigate={navigate_}
                      onNavigate={handleNavigate}
                      onSaveStatusChange={setSaveStatus}
                      onSaveReady={(fn) => { saveNowRef.current = fn; }}
                    />
                  );
                }
                return null;
              })}
            </Stack>
          )}
        </Box>

      </Box>

      <WorkspaceFAB
        status={saveStatus}
        onSave={() => saveNowRef.current?.()}
        onDelete={config.actions?.delete ? handleDelete : null}
        actions={fabActions}
      />
    </LocalizationProvider>
  );
}

// ─── LegacySectionView ────────────────────────────────────────────────────────
//
// Preserved for configs that have not yet migrated to nodes.

function LegacySectionView({ section, data, setData, params, repository, navigate, onNavigate, onSaveStatusChange, onSaveReady }) {
  const updateItem = useCallback(
    (repo, dto) => section.actions?.update?.(repo, dto, params),
    [section, params]
  );
  const { scheduleSave, saveNow, flush } = useAutosave({ repository, updateItem, onStatusChange: onSaveStatusChange });
  useEffect(() => { onSaveReady?.(saveNow); }, [saveNow]); // eslint-disable-line

  const handleUpdate = useCallback((path, value) => {
    setData(prev => {
      if (!prev) return prev;
      const next = setAtPath(prev, path, value);
      scheduleSave(next);
      return next;
    });
  }, [setData, scheduleSave]);

  const [subStates, setSubStates] = useState(() =>
    Object.fromEntries((section.sections ?? []).map(s => [s.key, { data: null, loading: !!s.query }]))
  );
  useEffect(() => {
    if (!section.sections?.length) return;
    const controllers = [];
    section.sections.forEach(sub => {
      if (!sub.query) return;
      setSubStates(prev => ({ ...prev, [sub.key]: { data: prev[sub.key]?.data ?? null, loading: true } }));
      const ctrl = { cancelled: false };
      controllers.push(ctrl);
      sub.query(repository, params)
        .then(list => { if (!ctrl.cancelled) setSubStates(prev => ({ ...prev, [sub.key]: { data: list, loading: false } })); })
        .catch(err => { if (!ctrl.cancelled) { setSubStates(prev => ({ ...prev, [sub.key]: { data: [], loading: false } })); } });
    });
    return () => { controllers.forEach(c => { c.cancelled = true; }); };
  }, [section.sections, repository, params]); // eslint-disable-line

  const refreshSub = useCallback((subKey) => {
    const sub = section.sections?.find(s => s.key === subKey);
    if (!sub?.query) return;
    setSubStates(prev => ({ ...prev, [subKey]: { data: prev[subKey]?.data ?? null, loading: true } }));
    sub.query(repository, params)
      .then(list => setSubStates(prev => ({ ...prev, [subKey]: { data: list, loading: false } })))
      .catch(() => {});
  }, [section.sections, repository, params]);

  const [pickerSub, setPickerSub] = useState(null);
  const handlePickerSelect = useCallback(async (raw) => {
    const sub = pickerSub; setPickerSub(null);
    if (!sub?.picker?.createFromPicker) return;
    flush();
    try {
      const result = await sub.picker.createFromPicker(repository, raw, params);
      if (sub.navigate?.getUrl && result) onNavigate(sub.navigate.getUrl(result, params));
      else refreshSub(sub.key);
    } catch (err) { console.error(`[LegacySectionView] pickerCreate:`, err); }
  }, [pickerSub, flush, repository, params, onNavigate, refreshSub]);

  const handleSubDelete = useCallback(async (sub, id) => {
    if (!sub.actions?.delete) return;
    try { await sub.actions.delete(repository, id, params); refreshSub(sub.key); }
    catch (err) { console.error(`[LegacySectionView] subDelete:`, err); }
  }, [repository, params, refreshSub]);

  const fields   = section.fields   ?? [];
  const sections = section.sections ?? [];
  const sorted   = [...fields.map(f => ({ ...f, _type: "field" })), ...sections.map(s => ({ ...s, _type: "subsection" }))]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const groups = [];
  for (const item of sorted) {
    if (item._type === "subsection") {
      const last = groups[groups.length - 1];
      if (last?.type === "subgroup") last.items.push(item);
      else groups.push({ type: "subgroup", key: `sg-${item.key}`, items: [item] });
    } else {
      groups.push({ type: "single", key: item.key, item });
    }
  }

  return (
    <Grid container spacing={{ xs: 2, md: 3 }}>
      {groups.map(group => {
        if (group.type === "subgroup") return (
          <Grid key={group.key} size={12}>
            <Stack direction="row" gap={{ xs: 2, md: 3 }} sx={{ flexWrap: "wrap" }}>
              {group.items.map(sub => {
                const { data: sd, loading: sl } = subStates[sub.key] ?? { data: [], loading: false };
                return (
                  <Box key={sub.key} sx={{ flex: "1 1 280px", minWidth: "280px", maxWidth: "100%" }}>
                    <RelationSection relation={sub} list={sd ?? []} isLoading={sl} data={data ?? {}} repository={repository}
                      itemId={params.bookingId} navigate={navigate} onListChange={() => {}}
                      onPickerOpen={(s) => setPickerSub(s)}
                      onItemClick={sub.navigate?.getUrl ? (item) => onNavigate(sub.navigate.getUrl(item, params)) : undefined}
                      onDelete={sub.actions?.delete ? (item) => handleSubDelete(sub, item.id) : undefined}
                    />
                  </Box>
                );
              })}
            </Stack>
          </Grid>
        );
        const { item } = group;
        return (
          <Grid key={item.key} size={item.gridSize ?? 12}>
            <ItemFieldRenderer field={item} data={data ?? {}} fieldOptions={{}} relationSelectValues={{}}
              onUpdate={handleUpdate} onRelationSelectChange={() => {}} repository={repository}
              itemId={params.bookingId} navigate={navigate}
            />
          </Grid>
        );
      })}
      {pickerSub?.picker && (
        <CatalogSelectorContainer open={!!pickerSub} onClose={() => setPickerSub(null)}
          title={pickerSub.picker.title} repository={repository} picker={pickerSub.picker}
          onSelect={handlePickerSelect}
          excludeIds={pickerSub.picker.getSelectedOfferId ? (subStates[pickerSub.key]?.data ?? []).map(pickerSub.picker.getSelectedOfferId).filter(Boolean) : []}
        />
      )}
    </Grid>
  );
}

