import { createRoot } from "react-dom/client";
import { NexusShowcase } from "../components/nexus-showcase";
const root = document.getElementById("root")!;
createRoot(root).render(<NexusShowcase base="../public/nexus" look={root.dataset.look as "colour" | undefined} />);
