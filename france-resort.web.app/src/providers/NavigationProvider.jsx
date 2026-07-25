import { useLocation } from "react-router";
import NavigationContext from "../navigation/NavigationContext";
import { useAuth } from "../hooks/useAuth";
import { useRouteContext } from "./RouteContext";
import sidebarConfig from "../containers/DynamicSidebarContainer/config.jsx";

export default function NavigationProvider({ children }) {
  const { context } = useAuth();
  const user = context?.user ?? null;
  const { pathname } = useLocation();
  const { pathPrefix } = useRouteContext();

  const value = {
    userRoles:   context?.roles ?? [],
    user,
    mainSidebar: sidebarConfig,
    pathPrefix,
    pathname,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}
