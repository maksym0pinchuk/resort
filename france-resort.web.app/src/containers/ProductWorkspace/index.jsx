import WorkspaceContainer from "../WorkspaceContainer";
import { config } from "./config.js";

export default function ProductWorkspace() {
  return <WorkspaceContainer config={config} />;
}
