(function () {
  const FIREBASE_DB_URL = "https://cb-digital-solutions-517b6-default-rtdb.asia-southeast1.firebasedatabase.app";
  const CACHE_KEY = "cb_digital_site_config_v2";

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;

    if (cfg.bgMain) {
      document.documentElement.style.backgroundColor = cfg.bgMain;
      if (document.body) document.body.style.backgroundColor = cfg.bgMain;
    }
    if (cfg.textMain && document.body) {
      document.body.style.color = cfg.textMain;
    }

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

    const updateDOM = () => {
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
      if (cfg.logoSize) {
        document.querySelectorAll("header a[href='/'] > div:first-child").forEach(el => {
          el.style.width = cfg.logoSize + "px";
          el.style.height = cfg.logoSize + "px";
        });
      }

      const firstSection = document.querySelector("main > section:first-child");
      if (firstSection && cfg.heroBannerBg) {
        firstSection.style.backgroundImage = `linear-gradient(rgba(4,9,20,${1 - (cfg.heroOpacity || 85) / 100}), rgba(4,9,20,0.92)), url('${cfg.heroBannerBg}')`;
        firstSection.style.backgroundSize = "cover";
        firstSection.style.backgroundPosition = "center";
      }

      const path = window.location.pathname;
      if (path === "/" || path === "/index.html") {
        const h1 = document.querySelector("main h1");
        if (h1 && cfg.heroTitle) h1.textContent = cfg.heroTitle;

        const sub = document.querySelector("main section:first-child p");
        if (sub && cfg.heroSubtitle) sub.textContent = cfg.heroSubtitle;
      }

      // Dynamic Team Members Rendering on about.html
      const teamGrid = document.getElementById("publicTeamGrid");
      if (teamGrid && Array.isArray(cfg.teamMembers) && cfg.teamMembers.length > 0) {
        teamGrid.innerHTML = cfg.teamMembers.map(m => {
          const initials = (m.name || "CB").split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
          const avatarHtml = m.photo
            ? `<img src="${m.photo}" alt="${m.name}" class="w-16 h-16 rounded-2xl object-cover border border-sky-400/30 shadow-lg shrink-0" />`
            : `<div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center font-display font-extrabold text-white text-xl shadow-lg shadow-sky-500/25 shrink-0">${initials}</div>`;
          return `
            <div class="glass-card rounded-3xl p-7 flex flex-col justify-between" ${cfg.bgCard ? `style="background-color: ${cfg.bgCard};"` : ""}>
              <div>
                <div class="flex items-center gap-4 mb-5">
                  ${avatarHtml}
                  <div>
                    <h3 class="font-display text-xl font-bold text-white" ${cfg.textMain ? `style="color: ${cfg.textMain};"` : ""}>${m.name}</h3>
                    <span class="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-semibold" ${cfg.secondary ? `style="color: ${cfg.secondary};"` : ""}>
                      ${m.role}
                    </span>
                  </div>
                </div>
                <p class="text-sm text-slate-300 leading-relaxed" ${cfg.textMuted ? `style="color: ${cfg.textMuted};"` : ""}>
                  ${m.bio}
                </p>
              </div>
            </div>
          `;
        }).join("");
      }

      if (cfg.primaryCta) {
        document.querySelectorAll("header a[href='/contact']").forEach(el => {
          if (el.classList.contains("bg-gradient-to-r")) el.textContent = cfg.primaryCta;
        });
      }

      if (cfg.whatsapp) {
        const cleanWa = cfg.whatsapp.replace(/[^0-9]/g, "");
        const msg = encodeURIComponent(cfg.waMessage || "Hi CB Digital Solutions, I would like to discuss a project.");
        document.querySelectorAll('a[href*="wa.me"]').forEach(el => {
          el.href = `https://wa.me/${cleanWa}?text=${msg}`;
        });
      }

      if (cfg.email) {
        document.querySelectorAll('a[href^="mailto:"]').forEach(el => {
          el.href = `mailto:${cfg.email}`;
          el.textContent = cfg.email;
        });
      }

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

  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached) applyConfig(cached);
  } catch (e) {}

  fetch(`${FIREBASE_DB_URL}/siteConfig.json?t=${Date.now()}`)
    .then(res => (res.ok ? res.json() : null))
    .then(liveCfg => {
      if (liveCfg && typeof liveCfg === "object") {
        localStorage.setItem(CACHE_KEY, JSON.stringify(liveCfg));
        applyConfig(liveCfg);
      }
    })
    .catch(() => {});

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