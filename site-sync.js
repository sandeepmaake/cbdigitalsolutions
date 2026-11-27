(function () {
  const FIREBASE_DB_URL = "https://cb-digital-solutions-517b6-default-rtdb.asia-southeast1.firebasedatabase.app";
  const CACHE_KEY = "cb_digital_site_config_v2";

  // 1. Apply theme & content immediately (0ms zero-flash render)
  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;

    // Colors & Backgrounds
    if (cfg.bgMain) {
      document.documentElement.style.backgroundColor = cfg.bgMain;
      if (document.body) document.body.style.backgroundColor = cfg.bgMain;
    }
    if (cfg.textMain && document.body) {
      document.body.style.color = cfg.textMain;
    }

    // Dynamic Style Overrides for Cards, Accents & Text
    let styleTag = document.getElementById("cb-live-theme-styles");
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "cb-live-theme-styles";
      document.head.appendChild(styleTag);
    }

    styleTag.textContent = `
      ${cfg.bgMain ? `body { background-color: ${cfg.bgMain} !important; }` : ""}
      ${cfg.bgCard ? `.glass-card { background-color: ${cfg.bgCard} !important; }` : ""}
      ${cfg.textMain ? `body, h1, h2, h3, h4 { color: ${cfg.textMain}; }` : ""}
      ${cfg.textMuted ? `p.text-slate-300, p.text-slate-400, li.text-slate-300, li.text-slate-400 { color: ${cfg.textMuted} !important; }` : ""}
      ${cfg.primary ? `a.bg-gradient-to-r, button.bg-gradient-to-r { background: ${cfg.primary} !important; }` : ""}
      ${cfg.secondary ? `.text-sky-400, .text-cyan-300 { color: ${cfg.secondary} !important; }` : ""}
    `;

    // DOM Content Updates (Runs once DOM is ready)
    const updateDOM = () => {
      // Brand Name & Tagline
      if (cfg.brandTitle) {
        document.querySelectorAll("header a[href='/'] span.font-display.font-bold").forEach(el => {
          el.textContent = cfg.brandTitle;
        });
      }
      if (cfg.brandTagline) {
        document.querySelectorAll("header a[href='/'] span.uppercase").forEach(el => {
          el.textContent = cfg.brandTagline;
        });
      }

      // Logo Size
      if (cfg.logoSize) {
        document.querySelectorAll("header a[href='/'] > div:first-child").forEach(el => {
          el.style.width = cfg.logoSize + "px";
          el.style.height = cfg.logoSize + "px";
        });
      }

      // Hero Banner Custom Image & Opacity
      const firstSection = document.querySelector("main > section:first-child");
      if (firstSection) {
        if (cfg.heroBannerBg) {
          firstSection.style.backgroundImage = `linear-gradient(rgba(4,9,20,${1 - (cfg.heroOpacity || 85) / 100}), rgba(4,9,20,0.92)), url('${cfg.heroBannerBg}')`;
          firstSection.style.backgroundSize = "cover";
          firstSection.style.backgroundPosition = "center";
        }
      }

      // Home Hero Title & Subtitle (Only on Home Page /)
      const path = window.location.pathname;
      if (path === "/" || path === "/index.html") {
        const h1 = document.querySelector("main h1");
        if (h1 && cfg.heroTitle) h1.textContent = cfg.heroTitle;

        const sub = document.querySelector("main section:first-child p");
        if (sub && cfg.heroSubtitle) sub.textContent = cfg.heroSubtitle;
      }

      // Primary CTA Text
      if (cfg.primaryCta) {
        document.querySelectorAll("header a[href='/contact']").forEach(el => {
          if (el.classList.contains("bg-gradient-to-r")) el.textContent = cfg.primaryCta;
        });
      }

      // WhatsApp Links & Number
      if (cfg.whatsapp) {
        const cleanWa = cfg.whatsapp.replace(/[^0-9]/g, "");
        const msg = encodeURIComponent(cfg.waMessage || "Hi CB Digital Solutions, I would like to discuss a project.");
        document.querySelectorAll('a[href*="wa.me"]').forEach(el => {
          el.href = `https://wa.me/${cleanWa}?text=${msg}`;
        });
      }

      // Email Links
      if (cfg.email) {
        document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
          el.href = `mailto:${cfg.email}`;
          el.textContent = cfg.email;
        });
      }

      // Footer Description & Copyright
      if (cfg.footerDesc) {
        const fDesc = document.querySelector("footer p.max-w-md");
        if (fDesc) fDesc.textContent = cfg.footerDesc;
      }
      if (cfg.footerText) {
        const fCopy = document.querySelector("footer .pt-8 p:first-child");
        if (fCopy) fCopy.textContent = cfg.footerText;
      }
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", updateDOM);
    } else {
      updateDOM();
    }
  }

  // Run immediately from localStorage cache to prevent any flash
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached) applyConfig(cached);
  } catch (e) {}

  // Fetch latest live config from Firebase Realtime Database
  fetch(`${FIREBASE_DB_URL}/siteConfig.json?t=${Date.now()}`)
    .then(res => (res.ok ? res.json() : null))
    .then(liveCfg => {
      if (liveCfg && typeof liveCfg === "object") {
        localStorage.setItem(CACHE_KEY, JSON.stringify(liveCfg));
        applyConfig(liveCfg);
      }
    })
    .catch(() => {});

  // Secret Admin Triggers (5-Tap Logo or Ctrl+Shift+A)
  document.addEventListener("DOMContentLoaded", () => {
    let tapCount = 0;
    let tapTimer = null;
    const logoLinks = document.querySelectorAll("header a[href='/']");

    logoLinks.forEach(logo => {
      logo.addEventListener("click", (e) => {
        tapCount++;
        clearTimeout(tapTimer);
        if (tapCount >= 5) {
          e.preventDefault();
          tapCount = 0;
          window.location.href = "/admin";
        } else {
          tapTimer = setTimeout(() => { tapCount = 0; }, 1200);
        }
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        window.location.href = "/admin";
      }
    });
  });
})();