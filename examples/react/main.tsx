import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@ai-design-system/react/style.css";
import "../shared/style.css";
import App from "./App";
import InteractiveLab from "./InteractiveLab";
const isLab =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("lab") === "interactive";
createRoot(document.getElementById("app")!).render(
  <StrictMode>
    {isLab ? <InteractiveLab /> : <App />}
  </StrictMode>,
);
