import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { strip } from "./strip";

createRoot(document.getElementById("root")!).render(<App />);

// The small line under the game: share it, add it to a phone, and see which version is running.
if (document.readyState === "complete") strip();
else window.addEventListener("load", () => strip());
