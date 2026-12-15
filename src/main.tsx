import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Aplica tema cedo, antes do React montar (evita flash).
(function bootstrapTheme() {
  try {
    const saved = localStorage.getItem("calculadoraRacing.theme.v1");
    const theme = saved === "light" ? "light" : "dark";
    document.documentElement.classList.add(theme);
  } catch {
    document.documentElement.classList.add("dark");
  }
})();

createRoot(document.getElementById("root")!).render(<App />);

// PWA: service worker (offline + instalável)
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  });
}
