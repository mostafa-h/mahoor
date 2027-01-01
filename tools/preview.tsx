import { createRoot } from "react-dom/client";
import { NexusShowcase } from "../components/nexus-showcase";
import { NexusSlices } from "../components/nexus-slices";
const root = document.getElementById("root")!;
const base = "../public/nexus", look = root.dataset.look;
createRoot(root).render(look === "still" ? <NexusSlices base={base} /> : <NexusShowcase base={base} look={look as "colour" | undefined} />);
