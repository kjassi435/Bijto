/* BIJTO page enhancer (ported from the old vanilla main.js).
   Runs after mount on every marketing page. */
import BIJTO from "./site-data.js";

export async function initPage() {
  if (typeof window === "undefined") return;
  window.BIJTO = BIJTO;
  if (window.__bijtoInitKey === location.pathname + location.search) return;
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-onclick]");
    if (el) { try { new Function("event", el.dataset.onclick).call(el, e); } catch (err) { console.error(err); } }
  });
  window.__bijtoInitKey = location.pathname + location.search;

  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const escHtml = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  async function loadTutors() {
    try {
      const r = await fetch("/api/tutors");
      if (r.ok) { const d = await r.json(); if (d.tutors && d.tutors.length) return d.tutors; }
    } catch (e) { /* file:// ya preview: static fallback */ }
    return BIJTO.tutors;
  }
  const ALL_TUTORS = await loadTutors();
  window.BIJTO_ME = null;
  try {
    const r = await fetch("/api/auth/me");
    if (r.ok) window.BIJTO_ME = (await r.json()).user || null;
  } catch (e) { /* demo mode */ }

  /* ---------- toast ---------- */
  let toastEl = null, toastTimer = null;
  BIJTO.toast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3400);
  };

  /* ---------- header shadow ---------- */
  const header = $(".header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- auth state in topbar ---------- */
  if (window.BIJTO_ME) {
    const tr = $(".topbar-right");
    const dash = window.BIJTO_ME.role === "admin" ? ["/admin", "Admin Panel"]
      : window.BIJTO_ME.role === "teacher" ? ["/teacher-dashboard", "Teacher Panel"]
      : ["/student-dashboard", "My Panel"];
    if (tr) tr.innerHTML = `<span style="color:#fff;font-weight:600">Hello, ${escHtml(window.BIJTO_ME.name.split(" ")[0])}</span><a href="${dash[0]}">${dash[1]}</a><a href="#" id="logoutLink">Logout</a>`;
    const lo = $("#logoutLink");
    if (lo) lo.addEventListener("click", async e => { e.preventDefault(); try { await fetch("/api/auth/logout", { method: "POST" }); } catch (_) {} location.reload(); });
  }

  /* ---------- mobile drawer ---------- */
  const drawer = $(".drawer");
  if (drawer && !drawer.dataset.built) {
    drawer.dataset.built = "1";
    const dHead = document.createElement("div");
    dHead.className = "drawer-head";
    dHead.innerHTML = `<a class="brand" href="/"><img src="images/logo.jpg" alt="BIJTO logo"></a>
      <button class="drawer-close" aria-label="Close menu">✕</button>`;
    drawer.prepend(dHead);
    const chev = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
    const groups = [];
    $$(".nav > *").forEach(el => {
      if (el.classList.contains("nav-item")) {
        const link = $(".nav-link", el);
        const kids = $$(".mega a", el);
        groups.push(`<div class="d-group">
          <button type="button" class="d-toggle" aria-expanded="false">${link.textContent.trim()}${chev}</button>
          <div class="d-links">
            <a class="d-all" href="${link.getAttribute("href")}">View all ${link.textContent.trim()} →</a>
            ${kids.map(k => `<a href="${k.getAttribute("href")}">${k.textContent.trim()}</a>`).join("")}
          </div>
        </div>`);
      } else if (el.classList.contains("nav-link")) {
        groups.push(`<a class="d-link" href="${el.getAttribute("href")}">${el.textContent.trim()}</a>`);
      }
    });
    const extra = `
      <a class="d-link" href="/faq">FAQ <span>Help</span></a>
      <a class="d-link" href="/login">Login <span>Account</span></a>
      <a class="d-link" href="/how-it-works">How it Works <span>Guide</span></a>`;
    drawer.insertAdjacentHTML("beforeend", `<div class="d-sub">Explore</div>${groups.join("")}${extra}
      <div class="drawer-cta">
        <a class="btn btn-primary btn-block" href="/register">Post Learning Need</a>
        <a class="btn btn-outline btn-block" href="/become-a-tutor">Join as Tutor — Free</a>
      </div>`);
    drawer.querySelectorAll(".d-toggle").forEach(btn => {
      btn.addEventListener("click", () => {
        const open = btn.closest(".d-group").classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
      });
    });
    const openBtn = $(".burger"), closeBtn = dHead.querySelector(".drawer-close"), veil = $(".drawer-veil");
    const close = () => { document.body.classList.remove("drawer-open"); if (openBtn) openBtn.setAttribute("aria-expanded", "false"); };
    const open = () => { document.body.classList.add("drawer-open"); if (openBtn) openBtn.setAttribute("aria-expanded", "true"); };
    if (openBtn) openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (veil) veil.addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("drawer-open")) close(); });
    drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", close));
  }

  /* ---------- active nav link ---------- */
  const pathNow = location.pathname.replace(/\/$/, "") || "/";
  $$(".nav-link, .drawer a.d-link, .drawer .d-links a").forEach(a => {
    const href = (a.getAttribute("href") || "").split("?")[0];
    if (href === pathNow) a.classList.add("active");
    else a.classList.remove("active");
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- animated counters ---------- */
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, target = parseInt(el.dataset.count, 10), dur = 1600;
      const t0 = performance.now();
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.4 });
  $$("[data-count]").forEach(el => cio.observe(el));

  /* ---------- carousels ---------- */
  $$(".car-wrap").forEach(wrap => {
    const track = $(".car-track", wrap);
    const prev = $(".car-btn.prev", wrap), next = $(".car-btn.next", wrap);
    if (!track) return;
    const step = () => (track.querySelector(".tutor-card, .tst, .blog-card, .city")?.offsetWidth || 320) + 22;
    if (prev) prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    if (next) next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

    /* mobile auto-slide for the testimonials carousel */
    if (track.id !== "tstWrap") return;
    const mq = window.matchMedia("(max-width: 720px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => reduced.matches ? "auto" : "smooth";
    let timer = null, resume = null, inView = true;

    const advance = () => {
      if (!track.querySelector(".tst")) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= maxScroll - 4) track.scrollTo({ left: 0, behavior: motion() });
      else track.scrollBy({ left: step(), behavior: motion() });
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    const start = () => {
      stop();
      if (!mq.matches || !inView || document.hidden) return;
      timer = setInterval(advance, 4000);
    };
    const hold = () => { stop(); clearTimeout(resume); resume = setTimeout(start, 7000); };

    mq.addEventListener("change", start);
    reduced.addEventListener("change", start);
    track.addEventListener("pointerdown", hold, { passive: true });
    document.addEventListener("visibilitychange", start);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(entries => {
        entries.forEach(e => { inView = e.isIntersecting; start(); });
      }, { threshold: 0.25 }).observe(track);
    } else start();
  });

  /* ---------- back to top ---------- */
  const topBtn = document.createElement("button");
  topBtn.className = "to-top";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`;
  document.body.appendChild(topBtn);
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", () => topBtn.classList.toggle("show", window.scrollY > 500), { passive: true });

  /* ---------- hero search ---------- */
  const heroForm = $("#heroSearch");
  if (heroForm) {
    heroForm.addEventListener("submit", e => {
      e.preventDefault();
      const q = $("#hs-what").value.trim();
      const cat = $("#hs-cat").value;
      const city = $("#hs-city").value;
      const params = new URLSearchParams();
      if (cat) params.set("cat", cat);
      if (q) params.set("q", q);
      if (city) params.set("city", city);
      location.href = "/find-tutors" + (params.toString() ? "?" + params : "");
    });
  }

  /* ---------- real auth / API forms ---------- */
  async function apiPost(path, data) {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || "Could not connect to the server — this is only a design preview. Please use the live link for full testing.");
    return d;
  }
  function formData(form) { return Object.fromEntries(new FormData(form).entries()); }
  function dashUrl(role) { return role === "admin" ? "/admin" : role === "teacher" ? "/teacher-dashboard" : "/student-dashboard"; }
  function wireAuthForm(id, path, extra) {
    const f = $("#" + id);
    if (!f) return;
    f.addEventListener("submit", async e => {
      e.preventDefault();
      const btn = $("[type=submit]", f);
      const data = { ...formData(f), ...extra };
      for (const key of ["subjects", "classes", "boards"]) {
        const boxes = $$(`input[name="${key}"]`, f);
        if (!boxes.length) continue;
        const vals = boxes.filter(b => b.checked).map(b => b.value);
        data[key] = vals.join(", ");
        if (key === "subjects" && !vals.length) {
          BIJTO.toast("Please select at least one subject.");
          const grp = boxes[0].closest(".field");
          if (grp) grp.classList.add("err");
          return;
        }
      }
      if (btn) btn.disabled = true;
      try {
        const d = await apiPost(path, data);
        BIJTO.toast(d.message || "Done!");
        setTimeout(() => { location.href = dashUrl(d.user.role); }, 900);
      } catch (err) {
        BIJTO.toast(err.message);
        if (btn) btn.disabled = false;
      }
    });
  }
  wireAuthForm("studentRegisterForm", "/api/auth/register", { role: "student" });
  wireAuthForm("tutorRegisterForm", "/api/auth/register", { role: "teacher" });
  wireAuthForm("loginForm", "/api/auth/login", {});
  const cForm = $("#contactForm");
  if (cForm) cForm.addEventListener("submit", async e => {
    e.preventDefault();
    try { const d = await apiPost("/api/contact", formData(cForm)); BIJTO.toast(d.message); cForm.reset(); }
    catch (err) { BIJTO.toast(err.message); }
  });

  /* ---------- generic form validation (demo submit) ---------- */
  $$("form[data-demo]").forEach(form => {
    form.addEventListener("submit", e => {
      e.preventDefault();
      let valid = true;
      $$("[required]", form).forEach(f => {
        const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
        f.closest(".field")?.classList.toggle("err", bad);
        if (bad) valid = false;
      });
      if (!valid) { BIJTO.toast("Please fill the highlighted fields correctly."); return; }
      const btn = $("[type=submit]", form);
      if (btn) { btn.disabled = true; btn.textContent = "Submitting..."; }
      setTimeout(() => {
        form.reset();
        if (btn) { btn.disabled = false; btn.textContent = form.dataset.btnText || "Submitted!"; }
        BIJTO.toast(form.dataset.success || "Thank you! Our team will contact you within 24 hours.");
        setTimeout(() => { if (btn) btn.textContent = btn.dataset.orig || "Submit"; }, 2500);
      }, 900);
      const btn2 = $("[type=submit]", form);
      if (btn2) btn2.dataset.orig = btn2.textContent;
    });
  });

  /* ---------- footer year ---------- */
  $$(".yr").forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- newsletter (footer) ---------- */
  $$(".nl-form").forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    const inp = $("input", f);
    if (!inp.value.trim() || !/^\S+@\S+\.\S+$/.test(inp.value)) { BIJTO.toast("Please enter a valid email address."); return; }
    f.reset();
    BIJTO.toast("Subscribed! Tutoring tips are on the way.");
  }));

  /* ---------- render: featured tutors (home) ---------- */
  const ft = $("#featuredTutors");
  if (ft) {
    const pick = ["priya-sharma", "rahul-verma", "vikram-singh", "anjali-gupta", "kavita-rao", "arjun-mehta", "neha-joshi", "deepak-yadav"];
    const curated = pick.map(id => ALL_TUTORS.find(t => t.id === id)).filter(Boolean);
    const newestApproved = ALL_TUTORS.filter(t => !pick.includes(t.id)).slice().reverse();
    ft.innerHTML = [...curated, ...newestApproved].slice(0, 12).map(BIJTO.tutorCard).join("");
    ft.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
  }

  /* ---------- render: testimonials (home + testimonial pages) ---------- */
  const tstWrap = $("#tstWrap");
  if (tstWrap) {
    tstWrap.innerHTML = BIJTO.testimonials.map(t => `
      <article class="tst reveal in">
        <span class="tst-quote">"</span>
        <span class="stars">${BIJTO.stars(t.stars)}</span>
        <p>${t.text}</p>
        <div class="tst-who"><img src="${t.img}" alt="${t.name}" loading="lazy"><div><b>${t.name}</b><small>${t.role}, ${t.city}</small></div></div>
      </article>`).join("");
  }

  /* ---------- render: cities (home) ---------- */
  const cityWrap = $("#cityWrap");
  if (cityWrap) {
    cityWrap.innerHTML = BIJTO.cities.map(c => `
      <a class="city reveal in" href="/find-tutors?city=${c.name}">
        <b>${c.name}</b><small>${c.tutors.toLocaleString("en-IN")}+ tutors</small>
      </a>`).join("");
  }

  /* ================= /find-tutors ================= */
  const listGrid = $("#tutorList");
  if (listGrid) {
    const params = new URLSearchParams(location.search);
    let state = {
      q: (params.get("q") || "").toLowerCase(),
      cat: params.get("cat") || "",
      city: params.get("city") || "",
      mode: params.get("mode") || "",
      maxFee: 2000, minRating: 0, sort: "rating"
    };

    const filter = () => ALL_TUTORS.filter(t => {
      if (state.cat && t.cat !== state.cat) return false;
      if (state.city && t.city.toLowerCase() !== state.city.toLowerCase()) return false;
      if (state.mode && !t.mode.some(m => m.toLowerCase().includes(state.mode.toLowerCase()))) return false;
      if (t.fee > state.maxFee) return false;
      if (t.rating < state.minRating) return false;
      if (state.q) {
        const hay = (t.name + " " + t.subjects.join(" ") + " " + t.qual + " " + t.subs.join(" ") + " " + (t.boards || []).join(" ")).toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    });

    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      feeLow: (a, b) => a.fee - b.fee,
      feeHigh: (a, b) => b.fee - a.fee,
      exp: (a, b) => b.exp - a.exp,
      reviews: (a, b) => b.reviews - a.reviews
    };

    const render = () => {
      let list = filter();
      list.sort(sorters[state.sort] || sorters.rating);
      $("#listCount").textContent = list.length;
      $("#listWhat").textContent =
        (BIJTO.categories.find(c => c.id === state.cat)?.name) ||
        (state.q ? `"${state.q}"` : "") || "All Categories";
      if (state.city) $("#listCity").textContent = " in " + state.city;
      listGrid.innerHTML = list.length
        ? list.map(BIJTO.tutorCard).join("")
        : `<div class="empty"><h3>No tutors match your filters</h3><p>Try widening your budget or clearing filters — new tutors join BIJTO every day.</p><button class="btn btn-outline btn-sm" style="margin-top:14px" onclick="document.querySelectorAll('#filtersForm input').forEach(i=>i.checked=true);document.querySelector('#feeRange').value=2000;document.querySelector('#feeRangeVal').textContent='Any';BIJTO.toast('Filters cleared.')">Clear all filters</button></div>`;
      listGrid.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
    };

    /* filters */
    const fForm = $("#filtersForm");
    if (fForm) {
      fForm.addEventListener("change", () => {
        state.cat = ($('input[name="fcat"]:checked', fForm)?.value) || state.cat;
        const city = $('input[name="fcity"]:checked', fForm);
        state.city = city ? city.value : "";
        const mode = $('input[name="fmode"]:checked', fForm);
        state.mode = mode ? mode.value : "";
        const rate = $('input[name="frate"]:checked', fForm);
        state.minRating = rate ? parseFloat(rate.value) || 0 : 0;
        render();
      });
      /* preselect from URL */
      if (state.cat) { const i = $(`input[name="fcat"][value="${state.cat}"]`, fForm); if (i) i.checked = true; }
      if (state.city) { $$('input[name="fcity"]', fForm).forEach(i => { if (i.value.toLowerCase() === state.city.toLowerCase()) i.checked = true; }); }
      $(".f-clear", fForm)?.addEventListener("click", () => {
        $$("input", fForm).forEach(i => { if (i.type === "checkbox" && i.value !== state.cat) i.checked = false; });
        const feeR = $("#feeRange"); if (feeR) { feeR.value = 2000; $("#feeRangeVal").textContent = "Any"; }
        state = { ...state, city: "", mode: "", maxFee: 2000, minRating: 0 };
        render();
      });
    }
    const feeR = $("#feeRange");
    if (feeR) feeR.addEventListener("input", () => {
      state.maxFee = +feeR.value;
      $("#feeRangeVal").textContent = feeR.value >= 2000 ? "Any" : "₹" + feeR.value;
      render();
    });
    const sortSel = $("#sortSel");
    if (sortSel) sortSel.addEventListener("change", () => { state.sort = sortSel.value; render(); });
    const qInput = $("#qAgain");
    if (qInput) {
      qInput.addEventListener("input", () => { state.q = qInput.value.trim().toLowerCase(); render(); });
      if (state.q) qInput.value = params.get("q");
    }
    render();
  }

  /* ================= /category-detail ================= */
  const catDetail = $("#catDetail");
  if (catDetail) {
    const params = new URLSearchParams(location.search);
    const catId = params.get("cat") || "academic";
    const cat = BIJTO.categories.find(c => c.id === catId) || BIJTO.categories[0];
    const sub = params.get("sub") || "";

    document.title = `${sub ? sub + " — " : ""}${cat.name} Tutors & Teachers | BIJTO`;
    $("#cd-name").textContent = (sub ? sub + " — " : "") + cat.name;
    $("#cd-sub").textContent = `Find verified ${cat.name.toLowerCase()} tutors near you. Compare ${cat.count.toLocaleString("en-IN")}+ teachers by experience, fee, rating and mode of teaching. Free demo class available.`;
    $("#crumb-cat").innerHTML = `<a href="/categories">Categories</a> <span>${cat.name}</span>`;

    const subsWrap = $("#cd-subs");
    if (subsWrap) subsWrap.innerHTML = cat.subs.map(s =>
      `<a class="chip${s === sub ? " active" : ""}" href="/category-detail?cat=${catId}&sub=${encodeURIComponent(s)}">${s}</a>`).join("");

    const list = ALL_TUTORS.filter(t => t.cat === cat.id && (!sub || t.subs.includes(sub)));
    const catList = $("#cd-tutors");
    if (catList) {
      catList.innerHTML = list.length
        ? list.map(BIJTO.tutorCard).join("")
        : `<div class="empty"><h3>New tutors are joining this category soon</h3><p>Be the first to know — post your learning need and we'll connect you.</p></div>`;
      catList.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
      $("#cd-count").textContent = list.length;
    }
    /* other categories aside */
    const other = $("#cd-other");
    if (other) other.innerHTML = BIJTO.categories.filter(c => c.id !== cat.id).slice(0, 6).map(c =>
      `<a class="d-link" href="/category-detail?cat=${c.id}">${c.name}<span>${c.count.toLocaleString("en-IN")}</span></a>`).join("");
  }

  /* ================= /tutor-profile ================= */
  const pf = $("#tutorProfile");
  if (pf) {
    const params = new URLSearchParams(location.search);
    const id = params.get("id") || "priya-sharma";
    const t = ALL_TUTORS.find(x => x.id === id) || ALL_TUTORS[0] || BIJTO.tutors[0];
    document.title = `${t.name} — ${t.subjects[0]} Tutor in ${t.city} | BIJTO`;
    $("#pf-render").innerHTML = `
      <div class="prose">
        <div class="crumbs"><a href="/">Home</a> <a href="/find-tutors">Find Tutors</a> <a href="/category-detail?cat=${t.cat}">${t.subjects[0]}</a> <span>${t.name}</span></div>
        <div class="tag-cloud">${[...t.subjects, ...(t.classes || []), ...(t.boards || []).map(b => b + " Board")].map(s => `<span>${s}</span>`).join("")}</div>
        <h2>About ${t.name}</h2>
        <p>${t.about}</p>
        <h3>Teaching highlights</h3>
        <ul class="tick-list">${t.highlights.map(h => `<li>${h}</li>`).join("")}</ul>
        <h3>Experience & Qualification</h3>
        <div class="edu-row">
          <div><div><b>${t.qual}</b><small>Highest qualification</small></div></div>
          <div><div><b>${t.exp} years — ${t.subjects[0]} teaching</b><small>Total experience</small></div></div>
          <div><div><b>${t.locality}, ${t.city}</b><small>Teaching location — ${t.mode.join(" & ")}</small></div></div>
        </div>
        ${t.availability ? `<h3>Availability</h3><p>${escHtml(t.availability)}</p>` : `<h3>Availability</h3><p>Book a demo slot to confirm availability. The BIJTO team will coordinate.</p>`}
        ${t.video_intro ? `<h3>Video Intro</h3><p><a class="btn btn-outline btn-sm" href="${escHtml(t.video_intro)}" target="_blank" rel="noopener">Watch video intro</a></p>` : ""}
        <h3>Reviews from students</h3>
        <div id="pfReviews" style="display:grid;gap:14px"><p style="color:var(--muted)">Reviews load ho rahe hain…</p></div>
        </div>
      </div>`;
    const companyWa = "919997737032";
    const companyPhone = "+919997737032";
    $("#pf-card-render").innerHTML = `
      <img class="pf-photo" src="${t.img}" alt="${t.name} — ${t.subjects[0]} tutor">
      <h2>${t.name} ${t.verified ? `<span class="tc-verified"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>Verified</span>` : ""}</h2>
      <p class="pf-qual">${t.qual}</p>
      <div class="pf-rating"><span class="stars">${BIJTO.stars(t.rating)}</span> <b>${t.rating}</b> (${t.reviews} reviews)</div>
      <div class="pf-stats">
        <div><b>${t.exp} yrs</b><small>Experience</small></div>
        <div><b>${t.rating}</b><small>Rating</small></div>
        <div><b>${t.response}</b><small>Responds in</small></div>
      </div>
      <div class="pf-price-row"><div><small>Starting fee</small><b>₹${t.fee}/hour</b></div><span class="badge badge-free">Demo FREE</span></div>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-outline" id="saveTutorBtn" style="flex:1" type="button">♡ Save Tutor</button>
        <button class="btn btn-outline" id="shareTutorBtn" style="flex:1" type="button">Share</button>
      </div>
      <a class="btn btn-wa btn-block" style="margin-top:10px" href="https://wa.me/${companyWa}?text=${encodeURIComponent('Hi BIJTO, I want more information about this tutor: '+t.name+' ('+t.id+')')}" target="_blank" rel="noopener">WhatsApp BIJTO (Company)</a>
      <a class="btn btn-outline btn-block" style="margin-top:8px" href="tel:${companyPhone}">Call BIJTO: ${companyPhone}</a>
      <p class="small-note" style="margin-top:8px">Student/tutor direct numbers are not shared. Contact happens through BIJTO.</p>
      <form id="demoBookingForm">
        <div class="field"><label>Your Name <i>*</i></label><input required name="sname" placeholder="e.g. Aman Gupta"></div>
        <div class="field" style="margin-top:12px"><label>Mobile Number <i>*</i></label><input required name="sphone" type="tel" pattern="[0-9+ ]{10,15}" placeholder="+91 98XXXXXX21"></div>
        <div class="field" style="margin-top:12px"><label>Preferred Date <i>*</i></label><input required name="date" type="date"></div>
        <div class="field" style="margin-top:12px"><label>Preferred Time</label><input name="time" type="time"></div>
        <button class="btn btn-primary btn-block" style="margin-top:16px" type="submit">Book FREE Demo Class</button>
        <p class="form-note">Demo class is 100% free. Booking is handled through the platform.</p>
      </form>`;
    /* --- real demo booking (student login required) --- */
    const bkForm = $("#demoBookingForm");
    if (bkForm) {
      const dIn = $('input[name="date"]', bkForm);
      if (dIn) dIn.min = new Date().toISOString().slice(0, 10);
      bkForm.addEventListener("submit", async e => {
        e.preventDefault();
        if (!window.BIJTO_ME) { BIJTO.toast("Please log in as a student first to book a demo."); setTimeout(() => location.href = "/login", 900); return; }
        if (window.BIJTO_ME.role !== "student") { BIJTO.toast("Demo can only be booked from a student account."); return; }
        const fd = formData(bkForm);
        try {
          const d = await apiPost("/api/bookings", { teacher_slug: t.id, teacher_id: t.user_id, date: fd.date, time: fd.time, subject: t.subjects[0], note: "Free demo class - " + (fd.sname || "") });
          BIJTO.toast(d.message);
          setTimeout(() => location.href = "/student-dashboard", 900);
        } catch (err) { BIJTO.toast(err.message); }
      });
    }
    /* --- save tutor (student) --- */
    const saveBtn = $("#saveTutorBtn");
    if (saveBtn) {
      if (window.BIJTO_ME && window.BIJTO_ME.role === "student") {
        fetch("/api/student/saved").then(r => r.ok ? r.json() : { tutors: [] }).then(d => {
          if ((d.tutors || []).some(x => x.id === t.id)) { saveBtn.textContent = "♥ Saved"; saveBtn.dataset.saved = "1"; }
        }).catch(() => {});
        saveBtn.addEventListener("click", async () => {
          try {
            const r = await fetch("/api/student/saved", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teacher_slug: t.id }) });
            const d = await r.json();
            if (!r.ok) throw new Error(d.error || "Something went wrong");
            saveBtn.textContent = d.saved ? "♥ Saved" : "♡ Save Tutor";
            BIJTO.toast(d.message);
          } catch (err) { BIJTO.toast(err.message); }
        });
      } else {
        saveBtn.addEventListener("click", () => { BIJTO.toast("Please log in as a student to save a tutor."); setTimeout(() => location.href = "/login", 900); });
      }
    }
    const shareBtn = $("#shareTutorBtn");
    if (shareBtn) shareBtn.addEventListener("click", async () => {
      const url = location.origin + "/tutor-profile?id=" + encodeURIComponent(t.id);
      const title = t.name + " - BIJTO Tutor";
      try {
        if (navigator.share) { await navigator.share({ title, text: "View this tutor on BIJTO", url }); }
        else { await navigator.clipboard.writeText(url); BIJTO.toast("Profile link copied!"); }
      } catch { try { await navigator.clipboard.writeText(url); BIJTO.toast("Profile link copied!"); } catch { BIJTO.toast(url); } }
    });

    /* --- real reviews from database --- */
    (async () => {
      const box = $("#pfReviews");
      if (!box) return;
      let revs = t.real_reviews || [];
      if (!revs.length) {
        try {
          const r = await fetch("/api/tutors/" + encodeURIComponent(t.id));
          if (r.ok) revs = (await r.json()).tutor.real_reviews || [];
        } catch (e) { /* static mode */ }
      }
      if (revs.length) {
        box.innerHTML = revs.map(r => `<div class="rev"><div class="rev-head"><div><b>${escHtml(r.student_name || "Student")}</b><small>${escHtml(r.created_at || "")}</small></div></div><span class="stars">${BIJTO.stars(r.rating)}</span><p style="margin:8px 0 0">${escHtml(r.text || "")}</p></div>`).join("");
      } else {
        box.innerHTML = `<p style="color:var(--muted)">No reviews for this tutor yet. The reviews below are shown as a demo.</p>` + BIJTO.testimonials.slice(0, 2).map(r => `<div class="rev"><div class="rev-head"><img src="${r.img}" alt="${escHtml(r.name)}"><div><b>${escHtml(r.name)}</b><small>${escHtml(r.role)}, ${escHtml(r.city)}</small></div></div><span class="stars">${BIJTO.stars(r.stars)}</span><p style="margin:8px 0 0">${escHtml(r.text)}</p></div>`).join("");
      }
    })();
  }

}
