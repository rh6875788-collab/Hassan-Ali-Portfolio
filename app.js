/* Navigation, motion preferences, project filtering, and contact form prefilling. */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  // The HA sculpture is continuous ambient artwork; there is no playback toggle.
  // Respect operating-system reduced-motion preferences for accessibility.
  let paused = media.matches;
  function applyMotion() {
    document.documentElement.classList.toggle("motion-paused", paused);
    document.dispatchEvent(
      new CustomEvent("portfolio-motion", { detail: { paused } }),
    );
  }
  applyMotion();
  media.addEventListener("change", (event) => {
    paused = event.matches;
    applyMotion();
  });

  const menu = $(".menu-toggle"),
    nav = $("#main-nav");
  function closeMenu(restoreFocus = false) {
    menu.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    if (restoreFocus) menu.focus();
  }
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });
  nav.addEventListener("click", () => closeMenu());
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true")
      closeMenu(true);
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".site-header") && nav.classList.contains("is-open"))
      closeMenu();
  });
  matchMedia("(max-width: 800px)").addEventListener("change", () =>
    closeMenu(),
  );

  // Enhance offscreen sections. Content is visible before JS and with reduced motion.
  if ("IntersectionObserver" in window && !paused) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("is-waiting");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px 30px", threshold: 0.03 },
    );
    $$(".reveal").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add("is-waiting");
        observer.observe(el);
      }
    });
  }

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$("[data-tilt]").forEach((el) => {
      let frame = 0;
      let rect = null;
      el.addEventListener("pointerenter", () => {
        rect = el.getBoundingClientRect();
      });
      el.addEventListener("pointermove", (event) => {
        if (paused) return;
        const bounds = rect || el.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          el.style.transform =
            "perspective(1000px) rotateX(" +
            -y * 7 +
            "deg) rotateY(" +
            x * 9 +
            "deg) translateY(-3px)";
        });
      });
      const reset = () => {
        rect = null;
        cancelAnimationFrame(frame);
        el.style.transform = "";
      };
      el.addEventListener("pointerleave", reset);
      document.addEventListener("portfolio-motion", reset);
    });
  }

  const filters = $$("[data-filter]");
  filters.forEach((button) =>
    button.addEventListener("click", () => {
      const selected = button.dataset.filter;
      filters.forEach((item) => {
        item.classList.toggle("active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      let count = 0;
      $$("[data-category]").forEach((project) => {
        project.hidden =
          selected !== "all" && selected !== project.dataset.category;
        if (!project.hidden) {
          project.classList.remove("is-waiting");
          count++;
        }
      });
      $("#filter-status").textContent =
        "Showing " + count + " project" + (count === 1 ? "" : "s");
    }),
  );

  const projectType = $("#project-type");
  const requestedService = new URLSearchParams(location.search).get("service");
  if (projectType && requestedService !== null && /^[0-3]$/.test(requestedService)) {
    projectType.selectedIndex = Number(requestedService) + 1;
  }
  if (projectType && new URLSearchParams(location.search).get("review") === "1") {
    projectType.value = "Free initial website review";
  }

})();

/* Site-wide spatial motion. Decorative depth never blocks links or forms. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  let paused = document.documentElement.classList.contains("motion-paused");
  const intro = document.querySelector(".page-intro, .case-intro");

  // The secondary pages get their own kinetic, perspective-projected HA insignia.
  if (intro) {
    const sigil = document.createElement("div");
    sigil.className = "depth-sigil";
    sigil.setAttribute("aria-hidden", "true");
    sigil.innerHTML =
      '<span class="depth-sigil-ring depth-ring-one"></span>' +
      '<span class="depth-sigil-ring depth-ring-two"></span>' +
      '<span class="depth-sigil-ring depth-ring-three"></span>' +
      '<span class="depth-sigil-core">HA<small>DEVELOPER</small></span>';
    intro.classList.add("depth-intro");
    intro.appendChild(sigil);
  }

  const cards = Array.from(document.querySelectorAll([
    ".project-visual", ".process-grid > article", ".toolkit-grid > article",
    ".feature-grid > article", ".architecture > div", ".case-cover",
    ".about-image", ".brief-card", ".contact-note", ".cta-inner",
  ].join(",")));
  cards.forEach(el => el.classList.add("depth-card"));

  function neutralize(el) {
    el.style.removeProperty("--depth-x");
    el.style.removeProperty("--depth-y");
  }
  if (finePointer.matches && !reduced.matches) {
    cards.forEach(el => {
      let pending = 0;
      let rect = null;
      el.addEventListener("pointerenter", () => {
        rect = el.getBoundingClientRect();
      });
      el.addEventListener("pointermove", event => {
        if (paused) return;
        const r = rect || el.getBoundingClientRect();
        const x = ((event.clientX - r.left) / r.width - .5) * 2;
        const y = ((event.clientY - r.top) / r.height - .5) * 2;
        cancelAnimationFrame(pending);
        pending = requestAnimationFrame(() => {
          el.style.setProperty("--depth-x", (-y * 3.2).toFixed(2) + "deg");
          el.style.setProperty("--depth-y", (x * 4).toFixed(2) + "deg");
        });
      }, {passive:true});
      el.addEventListener("pointerleave", () => {
        rect = null;
        cancelAnimationFrame(pending);
        neutralize(el);
      });
    });
  }

  document.querySelectorAll(
    ".service-row, .service-detail, .timeline > div, .why-work-list li, .contact-channels > a"
  ).forEach(el => el.classList.add("depth-rail"));

  // Stagger selected non-reveal elements as they enter the viewport.
  if (!reduced.matches && !paused && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("depth-arrived");
        observer.unobserve(entry.target);
      });
    }, {threshold:.05,rootMargin:"0px 0px 25px"});
    document.querySelectorAll(
      ".toolkit-grid > article, .process-grid > article, .feature-grid > article, .case-facts > div"
    ).forEach((el,i) => {
      if (el.classList.contains("reveal")) return;
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("depth-arriving");
      el.style.setProperty("--depth-delay", (i % 4) * 75 + "ms");
      observer.observe(el);
    });
    document.addEventListener("portfolio-motion", event => {
      if (event.detail.paused) {
        observer.disconnect();
        document.querySelectorAll(".depth-arriving").forEach(el => {
          el.classList.add("depth-arrived");
        });
      }
    });
  }
  document.addEventListener("portfolio-motion", event => {
    paused = event.detail.paused;
    if (paused) cards.forEach(neutralize);
  });

  // Offscreen CSS artwork should not compete with scrolling or the HA WebGL
  // sculpture. Paused animations resume from the same point when visible.
  if ("IntersectionObserver" in window) {
    const ambientObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.classList.toggle("ambient-offscreen", !entry.isIntersecting);
      });
    }, {rootMargin: "120px 0px"});
    document.querySelectorAll(
      ".hero-art, .depth-sigil, .respect-stage, .skill-band, .cta-orb"
    ).forEach(element => ambientObserver.observe(element));
  }
})();
