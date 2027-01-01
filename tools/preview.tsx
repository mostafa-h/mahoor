import { createRoot } from "react-dom/client";
import { NexusShowcase } from "../components/nexus-showcase";
createRoot(document.getElementById("root")!).render(<NexusShowcase base="../public/nexus" />);
