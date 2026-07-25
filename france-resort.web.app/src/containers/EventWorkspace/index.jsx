import WorkspaceContainer from "../WorkspaceContainer";
import { config } from "./config.js";

export default function EventWorkspace() {
  return <WorkspaceContainer config={config} />;
}
