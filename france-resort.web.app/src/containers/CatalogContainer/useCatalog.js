import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import openResourceWorkspace from '../../../../../applications/catalog/openResourceWorkspace/index.js';
import { invalidateCatalogItems } from './useCatalogItems.js';
import { entityWorkspaceApi } from '../../singletons.js';

function buildCreateOptions(navigate_) {
  return [
    {
      key: 'hotel-room',
      label: 'Кімната',
      context: 'hotel',
      color: '#d4af37',
      onCreate: async () => {
        const result = await entityWorkspaceApi.createHotelRoom({
          title: 'Нова кімната',
          roomNumber: '',
          capacity: 1,
          status: 'available',
        });
        invalidateCatalogItems('hotel');
        navigate_(`/workspace/hotel/room/${result.id}`);
      },
    },
    {
      key: 'restaurant-room',
      label: 'Зал',
      context: 'restaurant',
      color: '#4caf50',
      onCreate: async () => {
        const result = await entityWorkspaceApi.createRestaurantRoom({
          title: 'Новий зал',
          capacity: 1,
          status: 'available',
        });
        invalidateCatalogItems('restaurant');
        navigate_(`/workspace/restaurant/room/${result.id}`);
      },
    },
    {
      key: 'restaurant-product',
      label: 'Продукт',
      context: 'restaurant',
      color: '#26a69a',
      onCreate: async () => {
        const result = await entityWorkspaceApi.createRestaurantProduct({
          name: 'Новий продукт',
          price: 0,
          subtype: 'dish',
          attributes: {},
          isAvailable: true,
        });
        invalidateCatalogItems('restaurant');
        navigate_(`/workspace/restaurant/product/${result.id}`);
      },
    },
    {
      key: 'event-segment-offer',
      label: 'Пропозиція сегменту',
      context: 'event',
      color: '#9c27b0',
      onCreate: async () => {
        const result = await entityWorkspaceApi.createCatalogSession({
          title: 'Нова пропозиція',
          guestCount: 1,
        });
        invalidateCatalogItems('event');
        navigate_(`/workspace/event/segment-offer/${result.id}`);
      },
    },
    {
      key: 'event-service-offer',
      label: 'Пропозиція послуги',
      context: 'event',
      color: '#ff7043',
      onCreate: async () => {
        const result = await entityWorkspaceApi.createCatalogService({
          title: 'Нова послуга',
        });
        invalidateCatalogItems('event');
        navigate_(`/workspace/event/service-offer/${result.id}`);
      },
    },
  ];
}

export function useCatalog({ allItems, loading, context, activeType }) {
  const navigate_ = useNavigate();
  const [query, setQuery] = useState('');

  const handleQueryChange = useCallback((value) => setQuery(value), []);

  const items = useMemo(() => {
    let result = allItems;
    if (activeType != null) result = result.filter(i => i.type === activeType);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter(i => i.title?.toLowerCase().includes(q));
    }
    return result;
  }, [allItems, activeType, query]);

  const openWorkspace = useCallback((resource) => {
    const route = openResourceWorkspace(resource);
    if (route) navigate_(route);
  }, [navigate_]);

  const createOptions = useMemo(
    () => buildCreateOptions(navigate_, context),
    [navigate_, context],
  );

  return { query, handleQueryChange, items, loading, openWorkspace, createOptions };
}
