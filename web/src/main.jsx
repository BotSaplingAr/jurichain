import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/jetbrains-mono/400.css";
import App from "./App.jsx";
import "./styles.css";
import "./kilau.css";
import "./tema.css";
import { temaAwal } from "./tema.js";
import { mulaiPenerjemah } from "./i18n.js";

document.documentElement.dataset.tema = temaAwal();
document.documentElement.dataset.peran = "tamu";

createRoot(document.getElementById("root")).render(<App />);
mulaiPenerjemah();
