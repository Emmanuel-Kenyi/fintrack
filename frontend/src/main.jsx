import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import "./styles.css";
import "./auth.css";

import "./budgets.css";
import "./accounts.css";
const standaloneQuery = window.matchMedia("(display-mode: standalone)");

function syncDisplayMode() {
  const isStandalone = standaloneQuery.matches || window.navigator.standalone === true;
  document.documentElement.dataset.displayMode = isStandalone ? "app" : "web";
}

syncDisplayMode();
standaloneQuery.addEventListener?.("change", syncDisplayMode);

if ("serviceWorker" in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").then((registration) => registration.update()).catch(() => {});
    });
  } else {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => registration.unregister());
    });
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);