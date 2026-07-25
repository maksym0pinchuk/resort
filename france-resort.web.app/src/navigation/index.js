import { useContext } from "react";
import NavigationContext from "./NavigationContext";

export function useNavigation() {
  return useContext(NavigationContext);
}
