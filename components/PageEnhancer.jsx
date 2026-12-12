"use client";

import { useEffect } from "react";

/* Runs the ported vanilla enhancer (drawer, carousels, filters, forms)
   after the page mounts. Plain <a> links cause full reloads, so once
   per page view is enough. */
export default function PageEnhancer() {
  useEffect(() => {
    let alive = true;
    import("@/lib/enhance").then(m => {
      if (alive) m.initPage();
    });
    return () => {
      alive = false;
    };
  }, []);
  return null;
}
