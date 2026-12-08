import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ToastProvider } from "./component/Toast";
import { ConfirmProvider } from "./component/Confirm";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/auth.scss";
import "./styles/layout.scss";
import "./styles/dashboard.scss";
import "./styles/rightPanel.scss";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ToastProvider>
      <ConfirmProvider>
        <App />
      </ConfirmProvider>
    </ToastProvider>
  </StrictMode>,
);
