(function () {
  const FIREBASE_DB_URL = "https://cb-digital-solutions-517b6-default-rtdb.asia-southeast1.firebasedatabase.app";
  const CACHE_KEY = "cb_digital_site_config_v2";

  function applyConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;

    if (cfg.bgMain) {
      document.documentElement.style.backgroundColor = cfg.bgMain;
      if (document.body) document.body.style.backgroundColor = cfg.bgMain;
    }
    if (cfg.textMain && document.body) document.body.style.color = cfg.textMain;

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
      const path = window.location.pathname.replace(/\.html$/, "") || "/";

      // Custom Brand Logo Image & Sizing (Header + Footer)
      const logoSize = cfg.logoSize || 40;
      document.querySelectorAll("header a[href='/'], footer a[href='/']").forEach(brandLink => {
        const badgeBox = brandLink.querySelector("div:first-child");
        const textWrap = brandLink.querySelector("div:nth-child(2)");

        if (cfg.brandLogo) {
          if (badgeBox && badgeBox.tagName !== "IMG") {
            const img = document.createElement("img");
            img.src = cfg.brandLogo;
            img.alt = cfg.brandTitle || "CB Digital Solutions";
            img.style.cssText = `height:${logoSize}px; width:auto; object-fit:contain; border-radius:10px;`;
            badgeBox.replaceWith(img);
          } else if (badgeBox && badgeBox.tagName === "IMG") {
            badgeBox.src = cfg.brandLogo;
            badgeBox.style.height = logoSize + "px";
          }
          if (textWrap) {
            textWrap.style.display = cfg.hideBrandTextWithLogo ? "none" : "block";
          }
        } else if (badgeBox && badgeBox.tagName === "DIV") {
          badgeBox.style.width = logoSize + "px";
          badgeBox.style.height = logoSize + "px";
        }
      });

      // Brand Name & Tagline
      if (cfg.brandTitle) {
        document.querySelectorAll("header a[href='/'] span.font-display.font-bold").forEach(el => el.textContent = cfg.brandTitle);
      }
      if (cfg.brandTagline) {
        document.querySelectorAll("header a[href='/'] span.uppercase").forEach(el => el.textContent = cfg.brandTagline);
      }

      // Auto-Inject Custom Created Pages into Header Nav
      if (Array.isArray(cfg.customPages) && cfg.customPages.length) {
        const navs = document.querySelectorAll("header nav, #mobileMenu");
        navs.forEach(nav => {
          nav.querySelectorAll(".cb-custom-nav-link").forEach(n => n.remove());
          cfg.customPages.forEach(cp => {
            const a = document.createElement("a");
            a.href = `/page?p=${cp.slug}`;
            a.textContent = cp.menuName;
            a.className = nav.id === "mobileMenu"
              ? "cb-custom-nav-link block py-2 text-slate-300 hover:text-sky-400 font-medium"
              : "cb-custom-nav-link text-slate-300 hover:text-sky-400 transition-colors";
            nav.appendChild(a);
          });
        });
      }

      // Per-Page Headlines
      if (cfg.pageMeta && cfg.pageMeta[path]) {
        const pm = cfg.pageMeta[path];
        const h1 = document.querySelector("main h1");
        if (h1 && pm.headline) h1.textContent = pm.headline;
        const sub = document.querySelector("main section:first-child p");
        if (sub && pm.subtitle) sub.textContent = pm.subtitle;
      }

      // Hero Banner Image & Opacity
      const firstSection = document.querySelector("main > section:first-child");
      if (firstSection && cfg.heroBannerBg) {
        firstSection.style.backgroundImage = `linear-gradient(rgba(4,9,20,${1 - (cfg.heroOpacity || 85) / 100}), rgba(4,9,20,0.92)), url('${cfg.heroBannerBg}')`;
        firstSection.style.backgroundSize = "cover";
        firstSection.style.backgroundPosition = "center";
      }

      // Home Digital Marketing Services Dynamic Grid
      if ((path === "/" || path === "/index") && Array.isArray(cfg.homeServices) && cfg.homeServices.length) {
        const srvSection = document.querySelectorAll("main > section")[2];
        if (srvSection) {
          const grid = srvSection.querySelector(".grid");
          if (grid) {
            grid.innerHTML = cfg.homeServices.map((s, idx) => `
              <div class="glass-card rounded-3xl p-8 flex flex-col justify-between">
                <div>
                  <div class="inline-block px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-bold uppercase tracking-wider mb-5">
                    0${idx + 1} • ${s.badge || "Growth"}
                  </div>
                  <h3 class="font-display text-xl font-bold text-white">${s.title}</h3>
                  <p class="mt-3 text-sm text-slate-300 leading-relaxed">${s.desc}</p>
                </div>
                <div class="mt-6 pt-4 border-t border-sky-400/10">
                  <a href="/contact" class="text-xs font-bold text-sky-400 hover:text-cyan-300">${s.cta || "Get Free Consultation →"}</a>
                </div>
              </div>
            `).join("");
          }
        }
      }

      // Team Members on About Page
      const teamGrid = document.getElementById("publicTeamGrid");
      if (teamGrid && Array.isArray(cfg.teamMembers) && cfg.teamMembers.length > 0) {
        teamGrid.innerHTML = cfg.teamMembers.map(m => {
          const initials = (m.name || "CB").split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
          const avatarHtml = m.photo
            ? `<img src="${m.photo}" alt="${m.name}" class="w-16 h-16 rounded-2xl object-cover border border-sky-400/30 shadow-lg shrink-0" />`
            : `<div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center font-display font-extrabold text-white text-xl shadow-lg shrink-0">${initials}</div>`;
          return `
            <div class="glass-card rounded-3xl p-7">
              <div class="flex items-center gap-4 mb-5">
                ${avatarHtml}
                <div>
                  <h3 class="font-display text-xl font-bold text-white">${m.name}</h3>
                  <span class="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-semibold">${m.role}</span>
                </div>
              </div>
              <p class="text-sm text-slate-300 leading-relaxed">${m.bio}</p>
            </div>
          `;
        }).join("");
      }

      // Global CTA, WhatsApp, Email & Footer
      if (cfg.primaryCta) {
        document.querySelectorAll("header a[href='/contact']").forEach(el => {
          if (el.classList.contains("bg-gradient-to-r")) el.textContent = cfg.primaryCta;
        });
      }
      if (cfg.whatsapp) {
        const cleanWa = cfg.whatsapp.replace(/[^0-9]/g, "");
        const msg = encodeURIComponent(cfg.waMessage || "Hi CB Digital Solutions, I would like to discuss a project.");
        document.querySelectorAll('a[href*="wa.me"]').forEach(el => el.href = `https://wa.me/${cleanWa}?text=${msg}`);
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

      // Apply Visual On-Page Text Edits & Section Order
      const mainEl = document.querySelector("main");
      if (mainEl) {
        const sections = Array.from(mainEl.children).filter(el => el.tagName === "SECTION");
        sections.forEach((sec, i) => { if (!sec.dataset.cbSecId) sec.dataset.cbSecId = `sec_${i}`; });

        if (cfg.sectionOrder && Array.isArray(cfg.sectionOrder[path])) {
          cfg.sectionOrder[path].forEach(secId => {
            const targetSec = sections.find(s => s.dataset.cbSecId === secId);
            if (targetSec) mainEl.appendChild(targetSec);
          });
        }

        if (cfg.visualEdits && cfg.visualEdits[path]) {
          const editables = document.querySelectorAll("h1, h2, h3, p, a, button");
          Object.entries(cfg.visualEdits[path]).forEach(([idx, htmlVal]) => {
            if (editables[idx] && !editables[idx].closest("#cbVisualToolbar")) {
              editables[idx].innerHTML = htmlVal;
            }
          });
        }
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

  // Capture Contact Form Submissions -> Save to Firebase Enquiries Inbox
  document.addEventListener("DOMContentLoaded", () => {
    const forms = document.querySelectorAll("main form");
    forms.forEach(form => {
      form.addEventListener("submit", async () => {
        const inputs = form.querySelectorAll("input, select, textarea");
        const payload = { createdAt: new Date().toISOString() };
        inputs.forEach(inp => {
          const key = (inp.name || inp.id || inp.placeholder || "field").toLowerCase();
          if (key.includes("name")) payload.name = inp.value;
          else if (key.includes("phone") || key.includes("whatsapp") || inp.type === "tel") payload.phone = inp.value;
          else if (key.includes("email") || inp.type === "email") payload.email = inp.value;
          else if (key.includes("service") || inp.tagName === "SELECT") payload.service = inp.value;
          else if (key.includes("budget")) payload.budget = inp.value;
          else if (inp.tagName === "TEXTAREA" || key.includes("message")) payload.message = inp.value;
        });
        try {
          await fetch(`${FIREBASE_DB_URL}/enquiries.json`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
        } catch (err) {}
      });
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get("visualEdit") === "1" || localStorage.getItem("cb_visual_editor_mode") === "true") {
      localStorage.setItem("cb_visual_editor_mode", "true");
      activateVisualEditor();
    }

    let tapCount = 0;
    let tapTimer = null;
    document.querySelectorAll("header a[href='/']").forEach(logo => {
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

  function activateVisualEditor() {
    const path = window.location.pathname.replace(/\.html$/, "") || "/";
    const bar = document.createElement("div");
    bar.id = "cbVisualToolbar";
    bar.style.cssText = "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:99999;background:#070F22;border:2px solid #38BDF8;padding:10px 18px;border-radius:16px;display:flex;align-items:center;gap:12px;box-shadow:0 20px 50px rgba(0,0,0,0.8);font-family:sans-serif;font-size:12px;color:#fff;";
    bar.innerHTML = `
      <span style="color:#38BDF8;font-weight:800;">✦ VISUAL EDITOR ON</span>
      <span style="color:#CBD5E1;">Click any text to edit • Use ↑↓ to move sections</span>
      <button id="cbSaveVisualBtn" style="background:#0EA5E9;color:#fff;border:none;padding:7px 14px;border-radius:10px;font-weight:700;cursor:pointer;">Save & Publish Live</button>
      <button id="cbExitVisualBtn" style="background:#EF4444;color:#fff;border:none;padding:7px 12px;border-radius:10px;font-weight:700;cursor:pointer;">Exit</button>
    `;
    document.body.appendChild(bar);

    const editables = document.querySelectorAll("h1, h2, h3, p, a, button");
    editables.forEach(el => {
      if (el.closest("#cbVisualToolbar")) return;
      el.contentEditable = "true";
      el.style.outline = "1px dashed rgba(56,189,248,0.35)";
      el.addEventListener("click", e => e.preventDefault());
    });

    const mainEl = document.querySelector("main");
    if (mainEl) {
      Array.from(mainEl.children).filter(el => el.tagName === "SECTION").forEach((sec, idx) => {
        if (!sec.dataset.cbSecId) sec.dataset.cbSecId = `sec_${idx}`;
        sec.style.position = "relative";
        const ctrl = document.createElement("div");
        ctrl.style.cssText = "position:absolute;top:12px;right:16px;z-index:999;display:flex;gap:6px;";
        ctrl.innerHTML = `
          <button type="button" class="cb-sec-up" style="background:#0EA5E9;color:#fff;border:none;padding:5px 10px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;">↑ Move Up</button>
          <button type="button" class="cb-sec-dn" style="background:#2563EB;color:#fff;border:none;padding:5px 10px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;">↓ Move Down</button>
        `;
        sec.appendChild(ctrl);
        ctrl.querySelector(".cb-sec-up").onclick = () => { if (sec.previousElementSibling) mainEl.insertBefore(sec, sec.previousElementSibling); };
        ctrl.querySelector(".cb-sec-dn").onclick = () => { if (sec.nextElementSibling) mainEl.insertBefore(sec.nextElementSibling, sec); };
      });
    }

    document.getElementById("cbSaveVisualBtn").onclick = async () => {
      const cfg = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
      if (!cfg.visualEdits) cfg.visualEdits = {};
      if (!cfg.sectionOrder) cfg.sectionOrder = {};

      const pageEdits = {};
      editables.forEach((el, idx) => {
        if (!el.closest("#cbVisualToolbar")) pageEdits[idx] = el.innerHTML;
      });
      cfg.visualEdits[path] = pageEdits;

      if (mainEl) {
        cfg.sectionOrder[path] = Array.from(mainEl.children).filter(el => el.tagName === "SECTION").map(s => s.dataset.cbSecId);
      }

      localStorage.setItem(CACHE_KEY, JSON.stringify(cfg));
      await fetch(`${FIREBASE_DB_URL}/siteConfig.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg)
      });
      alert("All text & layout changes published live to Firebase!");
    };

    document.getElementById("cbExitVisualBtn").onclick = () => {
      localStorage.removeItem("cb_visual_editor_mode");
      window.location.href = path;
    };
  }
})();