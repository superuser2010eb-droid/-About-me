/* ==========================================================================
   Erfan Bateni — Portfolio Scripts
   Vanilla JS only. No frameworks. No shell execution.
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const LANG = document.body.dataset.lang || "en";

  /* ----------------------------------------------------------------------
     1. Footer year
     ---------------------------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ----------------------------------------------------------------------
     2. Mobile navigation
     ---------------------------------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    // Close menu when a link is clicked
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    // Close menu on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("open")) {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ----------------------------------------------------------------------
     3. Hero terminal typing animation
        Sequence: "hello word" -> pause -> "from erfan bateni"
     ---------------------------------------------------------------------- */
  const heroLine1 = document.getElementById("hero-line1");
  const heroLine2 = document.getElementById("hero-line2");
  const heroCursor1 = document.getElementById("hero-cursor1");
  const heroCursor2 = document.getElementById("hero-cursor2");

  function typeText(el, text, speed, done) {
    if (!el) {
      if (done) done();
      return;
    }
    if (prefersReducedMotion) {
      el.textContent = text;
      if (done) done();
      return;
    }
    let i = 0;
    const timer = setInterval(() => {
      el.textContent = text.slice(0, i + 1);
      i++;
      if (i >= text.length) {
        clearInterval(timer);
        if (done) done();
      }
    }, speed);
  }

  function startHeroTyping() {
    if (!heroLine1 || !heroLine2) return;

    heroLine1.textContent = "";
    heroLine2.textContent = "";
    if (heroCursor1) heroCursor1.hidden = false;
    if (heroCursor2) heroCursor2.hidden = true;

    typeText(heroLine1, "hello word", 85, () => {
      setTimeout(() => {
        if (heroCursor1) heroCursor1.hidden = true;
        if (heroCursor2) heroCursor2.hidden = false;
        typeText(heroLine2, "from erfan bateni", 75);
      }, 650);
    });
  }

  // Start when hero is visible (or immediately if no IO support)
  const heroSection = document.getElementById("hero");
  if (heroSection && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startHeroTyping();
            obs.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    heroObserver.observe(heroSection);
  } else {
    startHeroTyping();
  }

  /* ----------------------------------------------------------------------
     4. Projects accordion
     ---------------------------------------------------------------------- */
  const accordionTriggers = document.querySelectorAll(".accordion-trigger");

  accordionTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      const item = trigger.closest(".accordion-item");

      trigger.setAttribute("aria-expanded", String(!expanded));
      if (item) item.classList.toggle("open", !expanded);

      if (panel) {
        if (expanded) {
          panel.hidden = true;
        } else {
          panel.hidden = false;
          // Start terminal demo when panel opens (first time only)
          const term = panel.querySelector(".terminal[data-terminal]");
          if (term) startTerminal(term, true);
        }
      }
    });
  });

  /* ----------------------------------------------------------------------
     5. Terminal demonstrations (simulated, harmless, frontend-only)
        Data defines: command + output lines per project.
     ---------------------------------------------------------------------- */
  const TERMINAL_DATA = {
    aapt: {
      command: "python3 aapt.py --analyze sample.pcap",
      output: [
        "loading capture file...",
        "packets parsed: 128",
        "protocols: TCP 74, UDP 31, ICMP 23",
        "status: analysis complete"
      ]
    },
    bluewall: {
      command: "python3 blue_wall.py --scan logs/",
      output: [
        "reading log files...",
        "events reviewed: 342",
        "flagged: 2 unusual entries (review)",
        "status: monitoring active"
      ]
    },
    netanalyzer: {
      command: "python3 net_analyzer.py --summary",
      output: [
        "interface: eth0 (demo)",
        "captured flows: 57",
        "top protocol: TCP (68%)",
        "status: summary ready"
      ]
    }
  };

  const terminalState = new WeakMap();

  function typeInto(el, text, speed, done) {
    if (prefersReducedMotion) {
      el.textContent = text;
      if (done) done();
      return;
    }
    let i = 0;
    const timer = setInterval(() => {
      el.textContent = text.slice(0, i + 1);
      i++;
      if (i >= text.length) {
        clearInterval(timer);
        if (done) done();
      }
    }, speed);
  }

  function startTerminal(termEl, autoStart) {
    const key = termEl.dataset.terminal;
    const data = TERMINAL_DATA[key];
    if (!data) return;

    // Cancel any previous run
    const prev = terminalState.get(termEl);
    if (prev) prev.cancelled = true;
    const state = { cancelled: false };
    terminalState.set(termEl, state);

    const typedEl = termEl.querySelector(".term-typed");
    const outLines = Array.from(termEl.querySelectorAll(".term-out"));

    if (typedEl) typedEl.textContent = "";
    outLines.forEach((l) => (l.textContent = ""));

    if (!autoStart) return;

    const run = () => {
      if (state.cancelled) return;
      typeInto(typedEl, data.command, 45, () => {
        if (state.cancelled) return;
        let idx = 0;
        const nextLine = () => {
          if (state.cancelled || idx >= outLines.length) return;
          const lineEl = outLines[idx];
          const text = data.output[idx] || "";
          typeInto(lineEl, text, 22, () => {
            idx++;
            setTimeout(nextLine, 320);
          });
        };
        setTimeout(nextLine, 420);
      });
    };

    run();
  }

  // Replay buttons
  document.querySelectorAll(".terminal-replay").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.replay;
      const term = document.querySelector(`.terminal[data-terminal="${key}"]`);
      if (term) startTerminal(term, true);
    });
  });

  /* ----------------------------------------------------------------------
     6. Certificate modal
     ---------------------------------------------------------------------- */
  const modal = document.getElementById("cert-modal");
  const modalImg = document.getElementById("modal-img");
  const modalTitle = document.getElementById("modal-title");
  const modalOrg = document.getElementById("modal-org");
  const modalDate = document.getElementById("modal-date");
  let lastFocused = null;

  function openModal(card) {
    if (!modal) return;
    const img = card.querySelector("img");
    const title = card.querySelector(".cert-title");
    const org = card.querySelector(".cert-org");
    const date = card.querySelector(".cert-date");

    if (modalImg && img) {
      modalImg.src = img.src;
      modalImg.alt = img.alt || "";
    }
    if (modalTitle) modalTitle.textContent = title ? title.textContent : "";
    if (modalOrg) modalOrg.textContent = org ? org.textContent : "";
    if (modalDate) modalDate.textContent = date ? date.textContent : "";

    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";

    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.querySelectorAll(".cert-card").forEach((card) => {
    card.addEventListener("click", () => openModal(card));
  });

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* ----------------------------------------------------------------------
     7. Rotating bottom caption
     ---------------------------------------------------------------------- */
  const captionEl = document.getElementById("rotating-caption");

  const CAPTIONS = {
    en: [
      "Always learning, always exploring.",
      "Understanding systems, one layer at a time.",
      "Curiosity leads to better questions.",
      "Build, test, learn, repeat.",
      "Technology is a continuous journey."
    ],
    fa: [
      "همیشه در حال یادگیری، همیشه در حال کاوش.",
      "درک سیستم‌ها، لایه به لایه.",
      "کنجکاوی به پرسش‌های بهتر می‌رسد.",
      "بساز، آزمایش کن، یاد بگیر، تکرار کن.",
      "فناوری یک مسیر پیوسته است."
    ]
  };

  if (captionEl) {
    const list = CAPTIONS[LANG] || CAPTIONS.en;
    let index = 0;

    const rotate = () => {
      captionEl.classList.add("is-hidden");
      setTimeout(() => {
        index = (index + 1) % list.length;
        captionEl.textContent = list[index];
        captionEl.classList.remove("is-hidden");
      }, prefersReducedMotion ? 0 : 420);
    };

    // Respect reduced motion: no rotation
    if (!prefersReducedMotion) {
      setInterval(rotate, 4200);
    }
  }

  /* ----------------------------------------------------------------------
     8. Smooth scroll fallback (for browsers without CSS scroll-behavior)
     ---------------------------------------------------------------------- */
  if (!("scrollBehavior" in document.documentElement.style)) {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const targetId = anchor.getAttribute("href");
        if (targetId.length > 1) {
          const target = document.querySelector(targetId);
          if (target) {
            e.preventDefault();
            target.scrollIntoView();
          }
        }
      });
    });
  }
})();
