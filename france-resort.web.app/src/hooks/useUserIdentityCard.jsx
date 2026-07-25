import { useState, useEffect } from 'react';
import { authGateway, userRepository } from '../singletons.js';
import viewUserIdentityCard from '../../../../applications/identity/viewUserIdentityCard/index.js';
import logoutUser           from '../../../../applications/auth/logoutUser/index.js';

const GUEST = { isGuest: true, displayName: null, email: null, initials: '?' };

/**
 * Provides identity card data and a logout handler for the sidebar.
 * UI must not call authGateway or userRepository directly.
 */
export default function useUserIdentityCard() {
  const [card,    setCard]    = useState(GUEST);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    viewUserIdentityCard({ authGateway, userRepository })
      .then((data) => { if (!cancelled) { setCard(data); setLoading(false); } })
      .catch((err) => { console.error('[useUserIdentityCard]', err); if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []);

  function handleLogout() {
    logoutUser({ authGateway });
  }

  return { card, loading, handleLogout };
}
