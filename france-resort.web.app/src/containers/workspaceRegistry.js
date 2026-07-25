import EventWorkspace                    from './EventWorkspace';
import EventSegmentWorkspace             from './EventSegmentWorkspace';
import EventSegmentLocationWorkspace     from './EventSegmentLocationWorkspace';
import EventSegmentServiceWorkspace      from './EventSegmentServiceWorkspace';
import CatalogSessionWorkspace        from './CatalogSessionWorkspace';
import CatalogServiceWorkspace        from './CatalogServiceWorkspace';
import EventSegmentProductWorkspace, { EventSegmentProductOrderWorkspace } from './EventSegmentProductWorkspace';
import HotelRoomWorkspace                from './HotelRoomWorkspace';
import RestaurantRoomWorkspace           from './RestaurantRoomWorkspace';
import RestaurantProductWorkspace        from './RestaurantProductWorkspace';

/**
 * Workspace registry: maps context → entity → React component.
 *
 * Used by WorkspaceResolver to render the correct workspace for a given
 * /workspace/:context/:entity/:id route without encoding domain structure
 * into the URL hierarchy.
 *
 * To add a new workspace: import the component and add it here.
 *
 * @type {Record<string, Record<string, React.ComponentType>>}
 */
export const workspaceRegistry = {
  event: {
    order:           EventWorkspace,
    segment:         EventSegmentWorkspace,
    location:        EventSegmentLocationWorkspace,
    service:         EventSegmentServiceWorkspace,
    product:         EventSegmentProductWorkspace,
    'product-order': EventSegmentProductOrderWorkspace,
    'segment-offer': CatalogSessionWorkspace,
    'service-offer': CatalogServiceWorkspace,
  },
  hotel: {
    room: HotelRoomWorkspace,
  },
  restaurant: {
    room:    RestaurantRoomWorkspace,
    product: RestaurantProductWorkspace,
  },
};

