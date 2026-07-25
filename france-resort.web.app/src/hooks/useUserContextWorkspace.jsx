import { useState, useEffect } from 'react';
import { authGateway, userRepository, roleRepository } from '../singletons.js';
import viewUserContextWorkspace from '../../../../applications/identity/viewUserContextWorkspace/index.js';
import logoutUser               from '../../../../applications/auth/logoutUser/index.js';

const GUEST = {
  title: 'Guest',
  isGuest: true,
  fields: [
    { key: 'displayName', label: 'Name',  value: null },
    { key: 'email',       label: 'Email', value: null },
  ],
  actions: [{ key: 'logout', label: 'Logout', enabled: false }],
  permissions: { canCreateEvent: false, canEditEvent: false, canDeleteEvent: false },
};

const DEPS = { authGateway, userRepository, roleRepository };

/**
 * Provides the full UserContextWorkspace DTO for the AccountContainer.
 * Exposes action handlers — UI never calls infrastructure directly.
 */
export default function useUserContextWorkspace() {
  const [workspace, setWorkspace] = useState(GUEST);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    let cancelled = false;

    viewUserContextWorkspace(DEPS)
      .then((data) => { if (!cancelled) { setWorkspace(data); setLoading(false); } })
      .catch((err)  => { console.error('[useUserContextWorkspace]', err); if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []);

  function handleLogout() {
    logoutUser({ authGateway });
  }

  return { workspace, loading, handleLogout };
}
