import WorkspaceContainer from "../WorkspaceContainer";
import { config } from "./config.js";

export default function EventSegmentServiceWorkspace() {
  return <WorkspaceContainer config={config} />;
}
