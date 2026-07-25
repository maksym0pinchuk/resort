import WorkspaceContainer from "../WorkspaceContainer";
import { config } from "./config.js";

export default function EventSegmentWorkspace() {
  return <WorkspaceContainer config={config} />;
}
