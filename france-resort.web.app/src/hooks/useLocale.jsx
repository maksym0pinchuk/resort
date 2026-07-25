import { useContext } from "react";
import { LocaleContext } from "../providers/LocaleProvider";

export function useLocale() {
  return useContext(LocaleContext);
}
