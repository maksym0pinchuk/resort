import { createContext, useContext } from "react";

const RouteContext = createContext({ pathPrefix: "schedule", readOnly: false });

export function useRouteContext() {
  return useContext(RouteContext);
}

export function RouteContextProvider({ pathPrefix, readOnly = false, children }) {
  return (
    <RouteContext.Provider value={{ pathPrefix, readOnly }}>
      {children}
    </RouteContext.Provider>
  );
}
