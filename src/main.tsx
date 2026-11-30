import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Activa las fuentes de Google cargadas sin bloquear el primer pintado
// (antes con onload en línea, que la política de seguridad CSP no permite).
const fonts = document.getElementById("google-fonts") as HTMLLinkElement | null;
if (fonts) fonts.media = "all";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
