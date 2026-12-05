/* ============================================================
   Aqua Campanis — interacciones
   Canvas de océano, navegación, revelado y copia de paleta.
   Sin dependencias. Respeta prefers-reduced-motion.
   ============================================================ */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const body = document.body;

  /* ---------- header con fondo al hacer scroll ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- menú móvil ---------- */
  const menuBtn = document.getElementById("menu-btn");
  const nav = document.getElementById("nav");

  const closeMenu = () => {
    if (!nav || !menuBtn) return;
    nav.classList.remove("open");
    body.classList.remove("nav-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menú");
  };

  if (menuBtn && nav) {
    const toggleMenu = () => {
      const open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      body.classList.toggle("nav-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };

    menuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMenu();
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("open")) return;
      if (nav.contains(event.target) || menuBtn.contains(event.target)) return;
      closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
    window.addEventListener("hashchange", closeMenu);
  }

  /* ---------- revelado al hacer scroll ---------- */
  const revealEls = [...document.querySelectorAll(".reveal")];
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- enlace activo según sección ---------- */
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) =>
            link.classList.toggle("active", link.getAttribute("href") === id),
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- año del pie ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- copiar colores de la paleta ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = 0;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1900);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // file:// y navegadores sin permiso de portapapeles
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
      return ok;
    }
  };

  document.querySelectorAll(".swatch").forEach((swatch) => {
    swatch.addEventListener("click", async () => {
      const hex = swatch.dataset.hex;
      if (!hex) return;
      const copied = await copyText(hex);
      showToast(copied ? `${hex} copiado` : `${hex}`);
    });
  });

  /* ---------- brillo que sigue al puntero ---------- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && finePointer && !reduceMotion) {
    body.classList.add("has-pointer");
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener(
      "pointermove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
      },
      { passive: true },
    );

    const follow = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      window.requestAnimationFrame(follow);
    };
    follow();
  }

  /* ---------- inclinación suave del banner ---------- */
  const tilt = document.querySelector("[data-tilt]");
  if (tilt && finePointer && !reduceMotion) {
    const max = 5;
    tilt.addEventListener("pointermove", (event) => {
      const rect = tilt.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      tilt.style.transform = `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateY(-4px)`;
    });
    tilt.addEventListener("pointerleave", () => {
      tilt.style.transform = "";
    });
  }

  /* ---------- océano en canvas ---------- */
  const canvas = document.getElementById("ocean");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const rand = (min, max) => min + Math.random() * (max - min);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let bubbles = [];
    let frame = 0;
    let startTime = 0;

    const build = () => {
      const starCount = Math.round(Math.min(150, Math.max(46, (width * height) / 15000)));
      stars = Array.from({ length: starCount }, () => ({
        x: rand(0, width),
        y: rand(0, height * 0.88),
        r: rand(0.4, 1.5),
        alpha: rand(0.12, 0.62),
        twinkle: rand(0, Math.PI * 2),
        drift: rand(0.2, 1),
        gold: Math.random() < 0.12,
      }));

      const bubbleCount = Math.round(Math.min(26, Math.max(10, width / 42)));
      bubbles = Array.from({ length: bubbleCount }, () => ({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(0.8, 2.6),
        speed: rand(7, 20),
        alpha: rand(0.05, 0.16),
        phase: rand(0, Math.PI * 2),
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    };

    const draw = (now, once = false) => {
      const t = (now - startTime) / 1000;
      ctx.clearRect(0, 0, width, height);

      // estrellas
      for (const star of stars) {
        const twinkle = 0.62 + Math.sin(t * 0.8 + star.twinkle) * 0.38;
        const x = star.x + Math.sin(t * 0.08 + star.twinkle) * 2.4 * star.drift;
        ctx.beginPath();
        ctx.arc(x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = star.gold
          ? `rgba(255, 201, 107, ${star.alpha * twinkle})`
          : `rgba(125, 249, 255, ${star.alpha * twinkle})`;
        ctx.fill();
      }

      // burbujas que suben
      for (const bubble of bubbles) {
        bubble.y -= bubble.speed / 60;
        if (bubble.y < -12) {
          bubble.y = height + 12;
          bubble.x = rand(0, width);
        }
        const x = bubble.x + Math.sin(t * 0.7 + bubble.phase) * 4;
        ctx.beginPath();
        ctx.arc(x, bubble.y, bubble.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(47, 224, 207, ${bubble.alpha})`;
        ctx.fill();
      }

      // tres capas de olas al pie
      for (let layer = 0; layer < 3; layer += 1) {
        const base = height * (0.74 + layer * 0.09);
        const amplitude = 20 - layer * 4;
        const speed = 0.4 + layer * 0.13;
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, base);
        for (let x = 0; x <= width; x += 8) {
          const y =
            base +
            Math.sin(x * 0.012 + t * speed + layer * 1.7) * amplitude +
            Math.sin(x * 0.031 - t * speed * 1.6) * amplitude * 0.36;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        const gradient = ctx.createLinearGradient(0, base - amplitude, 0, height);
        gradient.addColorStop(0, `rgba(47, 224, 207, ${0.05 + layer * 0.02})`);
        gradient.addColorStop(1, "rgba(4, 18, 31, 0)");
        ctx.fillStyle = gradient;
        ctx.fill();
      }

      if (!once) frame = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (reduceMotion) {
        startTime = performance.now();
        draw(startTime, true);
        return;
      }
      if (frame) return;
      startTime = performance.now();
      frame = window.requestAnimationFrame(draw);
    };

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    if ("ResizeObserver" in window) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }

    resize();
    start();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });
  }
})();
