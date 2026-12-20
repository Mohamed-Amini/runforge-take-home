import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RunsPage } from "./runs/RunsPage/RunsPage";
import "./app.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RunsPage />
  </StrictMode>,
);
