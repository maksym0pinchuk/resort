import { useState, useEffect } from "react";
import { authGateway, userSnapshotReader, roleRepository } from "../singletons.js";
import getUserCapabilities from "../../../../applications/access/getUserCapabilities/index.js";

const DEFAULT = {
  userId:         null,
  canCreateEvent: false,
  canEditEvent:   false,
  canDeleteEvent: false,
};

/**
 * Returns the current user's event capabilities.
 * UI uses this to decide which actions to render — never calls accessControl directly.
 */
export default function useUserCapabilities() {
  const [capabilities, setCapabilities] = useState(DEFAULT);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    let cancelled = false;

    authGateway.getSession()
      .then((session) => {
        if (!session) return DEFAULT;
        return getUserCapabilities(
          { userSnapshotReader, roleRepository },
          { userId: session.userId },
        );
      })
      .then((caps) => { if (!cancelled) { setCapabilities(caps); setLoading(false); } })
      .catch((err) => { console.error("[useUserCapabilities]", err); if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, []);

  return { capabilities, loading };
}
