/* =========================================================
   Leonard Zaharia — Portfolio "classica"
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".header");
  const nav = document.querySelector(".nav");
  const navLinks = document.querySelectorAll(".nav a");

  // scorrimento morbido, ma immediato se l'utente ha fermato le animazioni
  const scrollMode = () =>
    document.body.classList.contains("a11y-nomotion") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";

  /* ---------- 1. Header: ombra quando si scorre ---------- */
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Menu mobile ---------- */
  const toggle = document.createElement("button");
  toggle.className = "nav-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-label", "Apri il menu");
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML = "<span></span><span></span>";
  header.querySelector(".header__inner").appendChild(toggle);

  const closeMenu = () => {
    document.body.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Apri il menu");
  };

  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- 3. Scroll morbido che tiene conto dell'header ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id === "#") {
        e.preventDefault();
        return;
      }
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - header.offsetHeight;
      window.scrollTo({ top, behavior: scrollMode() });
      history.replaceState(null, "", id);
    });
  });

  /* ---------- 4. Link attivo nel menu ---------- */
  const sections = [...navLinks]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) =>
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- 5. Comparsa degli elementi allo scroll ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = document.querySelectorAll(
    ".section-head, .project, .passions__head, .card, .contact__title, .contact__actions"
  );

  if (!reduceMotion && "IntersectionObserver" in window) {
    revealItems.forEach((el, i) => {
      el.classList.add("reveal");
      if (el.classList.contains("card")) el.style.transitionDelay = `${(i % 4) * 90}ms`;
    });

    const revealer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealItems.forEach((el) => revealer.observe(el));
  }

  /* ---------- 6. Anno nel footer sempre aggiornato ---------- */
  const copy = document.querySelector(".footer__copy");
  if (copy) copy.textContent = `© ${new Date().getFullYear()} Leonard Zaharia`;

  /* ---------- 7. Pulsante "torna su" ---------- */
  const toTop = document.querySelector(".to-top");
  if (toTop) {
    const toggleToTop = () => {
      toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener("scroll", toggleToTop, { passive: true });
    toggleToTop();

    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: scrollMode() });
      history.replaceState(null, "", location.pathname);
    });
  }

  /* ---------- 8. Lightbox: foto del progetto da "Vedi progetto" ---------- */
  // Ogni progetto mostra insieme, affiancate, la foto principale
  // (.project__media img) e le eventuali foto nascoste in .project__extra.
  // Le foto nella pagina non sono cliccabili: si apre solo da "Vedi progetto".
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Foto del progetto");
  lightbox.innerHTML = `
    <button class="lightbox__close" type="button" aria-label="Chiudi">✕</button>
    <figure class="lightbox__figure">
      <div class="lightbox__row"></div>
      <figcaption class="lightbox__caption"></figcaption>
    </figure>
  `;
  document.body.appendChild(lightbox);

  const lbRow = lightbox.querySelector(".lightbox__row");
  const lbCaption = lightbox.querySelector(".lightbox__caption");
  const lbClose = lightbox.querySelector(".lightbox__close");
  let lastFocus = null;

  const openLightbox = (gallery, title) => {
    lastFocus = document.activeElement;
    lbRow.replaceChildren(
      ...gallery.map((img) => {
        const copy = document.createElement("img");
        copy.className = "lightbox__img";
        copy.src = img.currentSrc || img.src;
        copy.alt = img.alt;
        return copy;
      })
    );
    // una foto: la sua descrizione; più foto: il nome del progetto
    lbCaption.textContent = gallery.length > 1 ? `${title} — ${gallery.length} foto` : gallery[0].alt;
    lightbox.classList.add("is-open");
    document.body.classList.add("lightbox-open");
    lbClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll(".project").forEach((project) => {
    const link = project.querySelector(".link-arrow");
    const gallery = [...project.querySelectorAll(".project__media img, .project__extra img")];
    if (!link || !gallery.length) return;
    const title = project.querySelector(".project__title")?.textContent.trim() || "";
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openLightbox(gallery, title);
    });
  });

  lbClose.addEventListener("click", closeLightbox);

  // clic sullo sfondo scuro (fuori dalle foto) = chiudi
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target.classList.contains("lightbox__figure") ||
        e.target.classList.contains("lightbox__row")) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
  });

  /* ---------- 9. Menu accessibilità ---------- */
  const a11y = document.querySelector(".a11y");
  if (a11y) {
    const STORAGE_KEY = "lz-accessibilita";
    const SIZES = [1, 1.15, 1.3, 1.5, 1.75];
    const a11yToggle = a11y.querySelector(".a11y__toggle");
    const a11yClose = a11y.querySelector(".a11y__close");
    const optButtons = a11y.querySelectorAll(".a11y__opt");
    const sizeButtons = a11y.querySelectorAll("[data-a11y-size]");
    const sizeValue = a11y.querySelector(".a11y__size-value");

    // opzioni che non possono stare attive insieme
    // (il contrasto elevato è un tema chiaro: con lui la modalità chiara non serve)
    const EXCLUSIVE = { contrast: "light", light: "contrast" };
    const KNOWN = [...optButtons].map((btn) => btn.dataset.a11y);

    let settings = { size: 0, options: [] };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.options)) {
        // tiene solo le opzioni che esistono ancora (es. la vecchia "dark")
        settings = { size: Number(saved.size) || 0, options: saved.options.filter((o) => KNOWN.includes(o)) };
      }
    } catch (_) { /* nessuna impostazione salvata */ }

    const save = () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
    };

    const apply = () => {
      settings.size = Math.min(Math.max(settings.size, 0), SIZES.length - 1);
      const zoom = SIZES[settings.size];
      document.documentElement.style.setProperty("--a11y-zoom", zoom);
      sizeValue.textContent = `${Math.round(zoom * 100)}%`;
      sizeButtons[0].disabled = settings.size === 0;
      sizeButtons[1].disabled = settings.size === SIZES.length - 1;

      optButtons.forEach((btn) => {
        const name = btn.dataset.a11y;
        const on = settings.options.includes(name);
        document.body.classList.toggle(`a11y-${name}`, on);
        btn.setAttribute("aria-pressed", String(on));
      });

      // modalità scura di base: si toglie con "Modalità chiara" o "Contrasto elevato"
      const light = settings.options.includes("light") || settings.options.includes("contrast");
      document.body.classList.toggle("a11y-dark", !light);
    };

    const openA11y = () => {
      a11y.classList.add("is-open");
      a11yToggle.setAttribute("aria-expanded", "true");
      a11yClose.focus();
    };
    const closeA11y = (returnFocus = true) => {
      if (!a11y.classList.contains("is-open")) return;
      a11y.classList.remove("is-open");
      a11yToggle.setAttribute("aria-expanded", "false");
      if (returnFocus) a11yToggle.focus();
    };

    a11yToggle.addEventListener("click", () =>
      a11y.classList.contains("is-open") ? closeA11y() : openA11y()
    );
    a11yClose.addEventListener("click", () => closeA11y());

    sizeButtons.forEach((btn) =>
      btn.addEventListener("click", () => {
        settings.size += Number(btn.dataset.a11ySize);
        apply();
        save();
      })
    );

    optButtons.forEach((btn) =>
      btn.addEventListener("click", () => {
        const name = btn.dataset.a11y;
        if (settings.options.includes(name)) {
          settings.options = settings.options.filter((o) => o !== name);
        } else {
          settings.options = settings.options.filter((o) => o !== EXCLUSIVE[name]);
          settings.options.push(name);
        }
        apply();
        save();
      })
    );

    a11y.querySelector(".a11y__reset").addEventListener("click", () => {
      settings = { size: 0, options: [] };
      apply();
      save();
    });

    // chiudi con Esc o cliccando fuori dal pannello
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeA11y();
    });
    document.addEventListener("click", (e) => {
      if (!a11y.contains(e.target)) closeA11y(false);
    });

    apply();
  }
});
