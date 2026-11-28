/* Ali Berrehail — Portfolio interactions (no dependencies) */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Header shadow on scroll ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile navigation ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("nav-menu");
  const toggleLabel = toggle.querySelector(".sr-only");

  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("open", open);
    toggleLabel.textContent = open ? "Close menu" : "Open menu";
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("open") && !e.target.closest(".nav")) setMenu(false);
  });
  window.matchMedia("(min-width: 1080px)").addEventListener("change", (mq) => { if (mq.matches) setMenu(false); });

  /* ---------- Active section highlighting ---------- */
  const links = Array.from(document.querySelectorAll(".nav-links a"));
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const sections = Array.from(byId.keys()).map((id) => document.getElementById(id)).filter(Boolean);

  if ("IntersectionObserver" in window) {
    const visible = new Map();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
      let best = null, bestRatio = 0;
      sections.forEach((s) => { const r = visible.get(s.id) || 0; if (r > bestRatio) { best = s.id; bestRatio = r; } });
      if (best) links.forEach((a) => {
        const on = a === byId.get(best);
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-30% 0px -55% 0px", threshold: [0, .01, .25, .5, 1] });
    sections.forEach((s) => spy.observe(s));

  }

  /* ---------- Scroll-driven 3D motion for content ----------
     Each .reveal gets --p from 0 (below the fold) to 1 (settled). */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  const progressBar = document.querySelector(".scroll-progress");
  const emblem = document.querySelector(".emblem");
  let ticking = false;
  // Layout positions ignore transforms (offsetTop), so the motion never feeds back into itself.
  const docTop = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  let tops = [];
  const measure = () => { tops = reveals.map((el) => [docTop(el), el.offsetHeight]); };
  measure();

  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    progressBar.style.setProperty("--sp", (max > 0 ? window.scrollY / max : 0).toFixed(4));
    if (reduce) return;
    const sy = window.scrollY;
    for (let i = 0; i < reveals.length; i++) {
      const el = reveals[i];
      const top = tops[i][0] - sy;
      if (top > vh * 1.3 || top + tops[i][1] < -vh * 0.3) continue;
      // starts at the bottom edge, settles at 72% of the viewport height
      const t = Math.min(1, Math.max(0, (vh - top) / (vh * 0.28)));
      const eased = 1 - Math.pow(1 - t, 3);
      el.style.setProperty("--p", eased.toFixed(3));
    }
    if (emblem) {
      const r = emblem.getBoundingClientRect();
      const c = (r.top + r.height / 2 - vh / 2) / vh; // -0.5..0.5 around centre
      emblem.style.setProperty("--tilt", (c * 50).toFixed(2));
    }
  };
  const onScrollFrame = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScrollFrame, { passive: true });
  window.addEventListener("resize", () => { measure(); onScrollFrame(); });
  window.addEventListener("load", () => { measure(); update(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); update(); });
  update();

  // Anything reached by in-page navigation should be fully visible.
  window.addEventListener("hashchange", () => setTimeout(update, 50));

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Contact form (Web3Forms) ---------- */
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const EMAIL = "a.ecommerce@outlook.fr";
  const PLACEHOLDER_KEY = "YOUR_WEB3FORMS_ACCESS_KEY";

  const setStatus = (msg, type) => {
    status.className = "form-status" + (type ? " " + type : "");
    status.innerHTML = msg;
  };

  const validate = () => {
    let firstInvalid = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const ok = field.value.trim() !== "" && field.checkValidity();
      field.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !firstInvalid) firstInvalid = field;
    });
    return firstInvalid;
  };

  form.querySelectorAll("input, textarea").forEach((f) =>
    f.addEventListener("input", () => { if (f.getAttribute("aria-invalid") === "true") f.setAttribute("aria-invalid", "false"); })
  );

  const mailtoLink = (data) => {
    const body = `${data.get("message")}\n\n— ${data.get("name")}${data.get("company") ? ", " + data.get("company") : ""}\n${data.get("email")}`;
    return `mailto:${EMAIL}?subject=${encodeURIComponent(data.get("subject"))}&body=${encodeURIComponent(body)}`;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const invalid = validate();
    if (invalid) {
      setStatus("Please fill in your name, a valid email, a subject and your message.", "err");
      invalid.focus();
      return;
    }

    const data = new FormData(form);
    if (data.get("botcheck")) return; // honeypot

    if (data.get("access_key") === PLACEHOLDER_KEY) {
      setStatus(`The online form is not connected yet. <a href="${mailtoLink(data)}">Send this message by email instead</a>.`, "err");
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const label = btn.querySelector(".btn-label");
    btn.disabled = true;
    label.textContent = "Sending…";
    setStatus("", "");

    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) {
        form.reset();
        setStatus("Thank you. Your message has been sent and I will reply as soon as possible.", "ok");
      } else {
        throw new Error(json.message || "Request failed");
      }
    } catch (err) {
      setStatus(`Sorry, the message could not be sent. Please email <a href="mailto:${EMAIL}">${EMAIL}</a> or use WhatsApp.`, "err");
    } finally {
      btn.disabled = false;
      label.textContent = "Send Message";
    }
  });
})();
