import { createContext, useContext } from "react";
import { roleRepository } from "../singletons.js";

const AccessContext = createContext({ roleRepository });

export function useAccess() {
  return useContext(AccessContext);
}

export default function AccessProvider({ children }) {
  return (
    <AccessContext.Provider value={{ roleRepository }}>
      {children}
    </AccessContext.Provider>
  );
}
