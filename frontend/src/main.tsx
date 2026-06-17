import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/routes/routes";
import { ensureCsrfToken } from "@core/api";

void ensureCsrfToken();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
