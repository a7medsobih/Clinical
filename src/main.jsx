import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import LoadingState from "./components/shared/LoadingState.jsx";
import "./styles/globals.css";
import "./i18n/i18n.js";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* Suspense waits until the translation file is loaded */}
    <Suspense fallback={<LoadingState />}>
      <App />
    </Suspense>
  </StrictMode>
);
