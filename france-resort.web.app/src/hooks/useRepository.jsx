import { useContext } from "react";
import { RepositoryContext } from "../providers/RepositoryProvider";

export function useRepository() {
  return useContext(RepositoryContext);
}