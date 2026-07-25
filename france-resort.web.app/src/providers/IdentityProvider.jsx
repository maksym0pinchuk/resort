import { createContext, useContext } from "react";
import { userRepository } from "../singletons.js";

const IdentityContext = createContext({ userRepository });

export function useIdentity() {
  return useContext(IdentityContext);
}

export default function IdentityProvider({ children }) {
  return (
    <IdentityContext.Provider value={{ userRepository }}>
      {children}
    </IdentityContext.Provider>
  );
}
