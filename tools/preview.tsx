import { createRoot } from "react-dom/client";
import { NexusShowcase } from "../components/nexus-showcase";
import { NexusSlices } from "../components/nexus-slices";
const root = document.getElementById("root")!;
const base = "../public/nexus", look = root.dataset.look;
// slices.html loads the settings file after this script, so a change there shows without building again.
addEventListener("DOMContentLoaded", () => createRoot(root).render(look === "still" ? <NexusSlices base={base} /> : <NexusShowcase base={base} look={look as "colour" | undefined} />));
