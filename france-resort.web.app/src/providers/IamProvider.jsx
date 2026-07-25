import { createContext, useContext } from "react";
import { authGateway, userRepository } from "../singletons.js";

const IamContext = createContext({ authGateway, userRepository });

export function useIam() {
  return useContext(IamContext);
}

export default function IamProvider({ children }) {
  return (
    <IamContext.Provider value={{ authGateway, userRepository }}>
      {children}
    </IamContext.Provider>
  );
}
