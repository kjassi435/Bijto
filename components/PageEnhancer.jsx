"use client";

import { useEffect } from "react";

function setupUiToggles() {
  if (typeof document === "undefined") return;
  const root = document.body;
  // dark mode
  const dark = localStorage.getItem("bijto_dark") === "1";
  root.classList.toggle("dark", dark);
  document.documentElement.lang = "en";

  if (document.getElementById("bijtoFloatTools")) return;
  const wrap = document.createElement("div");
  wrap.id = "bijtoFloatTools";
  wrap.className = "bijto-float-tools";
  wrap.innerHTML = `
    <button type="button" id="bijtoDarkToggle" title="Dark mode">${root.classList.contains("dark") ? "☀️ Light" : "🌙 Dark"}</button>
  `;
  document.body.appendChild(wrap);

  document.getElementById("bijtoDarkToggle").addEventListener("click", () => {
    const on = !document.body.classList.contains("dark");
    document.body.classList.toggle("dark", on);
    localStorage.setItem("bijto_dark", on ? "1" : "0");
    document.getElementById("bijtoDarkToggle").textContent = on ? "☀️ Light" : "🌙 Dark";
  });

}

/* Runs the ported vanilla enhancer (drawer, carousels, filters, forms)
   after the page mounts. Plain <a> links cause full reloads, so once
   per page view is enough. */
export default function PageEnhancer() {
  useEffect(() => {
    let alive = true;
    setupUiToggles();
    import("@/lib/enhance").then(m => {
      if (alive) m.initPage();
    });
    return () => {
      alive = false;
    };
  }, []);
  return null;
}
