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

    /* ---------- Reveal on scroll ---------- */
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); reveal.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    document.querySelectorAll(".reveal").forEach((el, i) => {
      el.style.transitionDelay = (i % 4) * 60 + "ms";
      reveal.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
  }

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
