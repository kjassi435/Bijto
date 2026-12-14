"use client";

import { useEffect } from "react";

function setupUiToggles() {
  if (typeof document === "undefined") return;
  const root = document.body;
  // dark mode
  const dark = localStorage.getItem("bijto_dark") === "1";
  root.classList.toggle("dark", dark);
  // lang
  const lang = localStorage.getItem("bijto_lang") || "en";
  document.documentElement.lang = lang === "hi" ? "hi" : "en";
  document.documentElement.dataset.lang = lang;

  if (document.getElementById("bijtoFloatTools")) return;
  const wrap = document.createElement("div");
  wrap.id = "bijtoFloatTools";
  wrap.className = "bijto-float-tools";
  wrap.innerHTML = `
    <button type="button" id="bijtoDarkToggle" title="Dark mode">${root.classList.contains("dark") ? "☀️ Light" : "🌙 Dark"}</button>
    <button type="button" id="bijtoLangToggle" title="Language">${lang === "hi" ? "EN" : "हिंदी"}</button>
  `;
  document.body.appendChild(wrap);

  document.getElementById("bijtoDarkToggle").addEventListener("click", () => {
    const on = !document.body.classList.contains("dark");
    document.body.classList.toggle("dark", on);
    localStorage.setItem("bijto_dark", on ? "1" : "0");
    document.getElementById("bijtoDarkToggle").textContent = on ? "☀️ Light" : "🌙 Dark";
  });
  document.getElementById("bijtoLangToggle").addEventListener("click", () => {
    const cur = localStorage.getItem("bijto_lang") || "en";
    const next = cur === "hi" ? "en" : "hi";
    localStorage.setItem("bijto_lang", next);
    document.documentElement.lang = next === "hi" ? "hi" : "en";
    document.documentElement.dataset.lang = next;
    document.getElementById("bijtoLangToggle").textContent = next === "hi" ? "EN" : "हिंदी";
    applyLang(next);
  });
  applyLang(lang);
}

function applyLang(lang) {
  // Lightweight toggle for key shell labels (foundation; full copy remains bilingual)
  const map = lang === "hi" ? {
    "Find Tutors":"ट्यूटर खोजें","Become a Tutor":"ट्यूटर बनें","Login":"लॉगिन","Sign Up":"साइन अप","Home":"होम"
  } : {};
  if (!Object.keys(map).length) return; // English is default content
  document.querySelectorAll("a,button").forEach(el => {
    const t = el.textContent.trim();
    if (map[t]) el.textContent = map[t];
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
