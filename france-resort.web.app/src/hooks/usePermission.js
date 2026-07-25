import { useCallback } from "react";
import { useAuth } from "./useAuth";
import { accessService } from "../singletons.js";

/**
 * Returns a synchronous `can` helper backed by AccessService.
 * Reads the UserContext (with pre-loaded roles) from AuthContext.
 *
 * @returns {{ can: (action: string, resourceContext?: object) => boolean }}
 */
export function usePermission() {
  const { context } = useAuth();

  const can = useCallback(
    (action, resourceContext = {}) => {
      if (!context) return false;
      return accessService.can(context, action, resourceContext).allowed;
    },
    [context],
  );

  return { can };
}
