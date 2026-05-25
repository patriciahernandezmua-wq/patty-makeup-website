(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ── helpers ──────────────────────────────────────────────────────────────
  function $ (sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  // ── language switcher ────────────────────────────────────────────────────
  function initLang() {
    var html    = document.documentElement;
    var btnEn   = $("#btn-en");
    var btnEs   = $("#btn-es");
    if (!btnEn || !btnEs) return;

    var stored = "";
    try { stored = localStorage.getItem("pm-lang") || ""; } catch (_) {}
    var active = (stored === "es") ? "es" : "en";
    applyLang(active);

    btnEn.addEventListener("click", function () { applyLang("en"); });
    btnEs.addEventListener("click", function () { applyLang("es"); });

    function applyLang(lang) {
      active = lang;
      html.lang = lang;
      if (lang === "es") {
        html.classList.remove("lang-en");
        html.classList.add("lang-es");
      } else {
        html.classList.remove("lang-es");
        html.classList.add("lang-en");
      }
      btnEn.classList.toggle("is-active", lang === "en");
      btnEs.classList.toggle("is-active", lang === "es");
      btnEn.setAttribute("aria-pressed", lang === "en" ? "true" : "false");
      btnEs.setAttribute("aria-pressed", lang === "es" ? "true" : "false");
      try { localStorage.setItem("pm-lang", lang); } catch (_) {}
    }
  }

  // ── header scroll ────────────────────────────────────────────────────────
  function initHeader() {
    var header = $("#site-header");
    if (!header) return;
    var scrolled = false;

    function onScroll() {
      var now = window.scrollY > 40;
      if (now !== scrolled) {
        scrolled = now;
        header.classList.toggle("is-scrolled", scrolled);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // ── hamburger ────────────────────────────────────────────────────────────
  function initHamburger() {
    var btn  = $("#hamburger");
    var nav  = $("#main-nav");
    if (!btn || !nav) return;
    var open = false;

    btn.addEventListener("click", function () {
      open = !open;
      btn.classList.toggle("is-open", open);
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    });

    // Close on nav link click
    $$(".nav-link, .nav-cta-mobile .btn", nav).forEach(function (link) {
      link.addEventListener("click", function () {
        if (!open) return;
        open = false;
        btn.classList.remove("is-open");
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Open menu");
        document.body.style.overflow = "";
      });
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (open && e.key === "Escape") {
        open = false;
        btn.classList.remove("is-open");
        nav.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Open menu");
        document.body.style.overflow = "";
        btn.focus();
      }
    });
  }

  // ── smooth scroll for anchors ─────────────────────────────────────────────
  function initSmoothScroll() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 68;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  }

  // ── scroll reveals ────────────────────────────────────────────────────────
  function initReveals() {
    var els = $$("[data-reveal]");
    if (!els.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -3% 0px" });

    els.forEach(function (el) { io.observe(el); });

    // Safety: force-reveal anything in viewport after 6s
    setTimeout(function () {
      $$("[data-reveal]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight + 80) {
          el.classList.add("is-revealed");
        }
      });
    }, 6000);
  }

  // ── hero GSAP parallax ────────────────────────────────────────────────────
  function initHeroParallax() {
    if (!window.gsap || !window.ScrollTrigger) return;
    var wrap = $("#hero-parallax");
    var img  = wrap && wrap.querySelector(".hero-img");
    if (!img) return;

    gsap.registerPlugin(ScrollTrigger);

    gsap.to(img, {
      yPercent: 12,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }

  // ── footer year ───────────────────────────────────────────────────────────
  function initYear() {
    var el = $("#footer-year");
    if (el) el.textContent = (data.year || new Date().getFullYear());
  }

  // ── hero text entrance animation ──────────────────────────────────────────
  function initHeroEntrance() {
    if (!window.gsap) return;
    var loc   = $(".hero-location");
    var title = $(".hero-title");
    var sub   = $(".hero-sub:not([data-lang='es'])");
    var ctas  = $(".hero-ctas");
    var contacts = $(".hero-contacts");

    var els = [loc, title, sub, ctas, contacts].filter(Boolean);
    if (!els.length) return;

    gsap.from(els, {
      opacity: 0,
      y: 20,
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.1,
      delay: 0.2
    });
  }

  // ── boot ──────────────────────────────────────────────────────────────────
  function boot() {
    safe(initLang,          "initLang");
    safe(initHeader,        "initHeader");
    safe(initHamburger,     "initHamburger");
    safe(initSmoothScroll,  "initSmoothScroll");
    safe(initReveals,       "initReveals");
    safe(initYear,          "initYear");

    if (window.gsap && window.ScrollTrigger) {
      try { gsap.registerPlugin(ScrollTrigger); } catch (_) {}
      safe(initHeroParallax, "initHeroParallax");
    }
    if (window.gsap) {
      safe(initHeroEntrance, "initHeroEntrance");
    }

    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

})();
