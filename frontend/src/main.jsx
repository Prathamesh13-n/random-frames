import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { Journal } from "./context/Journal";
import App from "./App";
import "@fontsource/inter/latin-400.css";
import "@fontsource/playfair-display/latin-500.css";
import "@fontsource/playfair-display/latin-500-italic.css";
import "@fontsource/space-mono/latin-400.css";
import "./styles/main.css";
import "./styles/journal.css";
import "./styles/phone-feed.css";
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ProtectedRoute>
          <Journal>
            <App />
          </Journal>
        </ProtectedRoute>
      </AuthProvider>
    </MotionConfig>
  </BrowserRouter>,
);
