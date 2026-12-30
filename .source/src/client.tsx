import {createRoot, hydrateRoot} from "react-dom/client";
import {App, route, normalizeLegacyRoute} from "./main";
import "@fontsource/almendra-sc/latin-400.css";
import "./style.css";

const initial = route();
normalizeLegacyRoute();
try {
  if (!sessionStorage.akumiVisit) {
    document.body.classList.add("intro");
    sessionStorage.akumiVisit = "1";
  }
} catch {
  /* navegación privada */
}
const root = document.getElementById("root")!;
if (root.hasChildNodes() && initial === route()) hydrateRoot(root, <App initial={initial} />);
else createRoot(root).render(<App initial={route()} />);
