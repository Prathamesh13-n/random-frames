import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Journal } from "./context/Journal";
import App from "./App";
import "@fontsource/inter/latin-400.css";
import "@fontsource/playfair-display/latin-500.css";
import "@fontsource/playfair-display/latin-500-italic.css";
import "@fontsource/space-mono/latin-400.css";
import "./styles/main.css";
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <Journal>
        <App />
      </Journal>
    </MotionConfig>
  </BrowserRouter>,
);
