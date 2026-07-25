import { useEffect, useState, createContext } from "react";
import { authService, identityService } from "../singletons.js";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [status,  setStatus]  = useState("checking");
  const [session, setSession] = useState(null);
  const [context, setContext] = useState(null);

  useEffect(() => {
    const unsubscribe = authService.onSessionChanged(async (session) => {
      if (!session) {
        setSession(null);
        setContext(null);
        setStatus("unauthenticated");
        return;
      }

      try {
        const userContext = await identityService.resolve(session);
        setSession(session);
        setContext(userContext);
        setStatus("authenticated");
      } catch {
        setSession(session);
        setContext(null);
        setStatus("authenticated");
      }
    });

    return () => unsubscribe?.();
  }, []);

  // Expose both the Session and the UserContext (which carries user + permissions).
  // Legacy consumers that expect { user, permissions } can read context.user / context.permissions.
  return (
    <AuthContext.Provider value={{ session, context, status }}>
      {children}
    </AuthContext.Provider>
  );
}
