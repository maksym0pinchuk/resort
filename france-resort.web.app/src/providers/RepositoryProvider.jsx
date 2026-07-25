import { createContext } from "react";
import { eventRepository as repository } from "../singletons.js";

export const RepositoryContext = createContext();

export function RepositoryProvider({ children }) {
  return (
    <RepositoryContext.Provider value={repository}>
      {children}
    </RepositoryContext.Provider>
  );
}
