/* ARYX PLAY — interaction layer
   Aurora particles, nav scroll state, reveal-on-scroll, download tracking. */

(() => {
  "use strict";

  const DOWNLOAD_URL =
    "https://pub-12c03d0a2ede410da4216bfc7d6566cb.r2.dev/ARYX_PLAY_v1.0.apk";

  // Attach download URL + filename to every APK link on the page.
  document.querySelectorAll('a[href*=".apk"]').forEach((link) => {
    link.href = DOWNLOAD_URL;
    link.setAttribute("download", "ARYX_PLAY_v1.0.apk");
    link.setAttribute("rel", "noopener noreferrer");
    link.addEventListener("click", trackDownload);
  });

  /* ---------- Nav scroll state ---------- */
  const nav = document.getElementById("nav");
  if (nav) {
    let lastY = 0;
    window.addEventListener("scroll", () => {
      const y = window.pageYOffset;
      nav.classList.toggle("scrolled", y > 40);
      lastY = y;
    }, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length > 0) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      revealEls.forEach((el) => el.classList.add("visible"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

      revealEls.forEach((el) => io.observe(el));
    }
  }

  /* ---------- Aurora particles ---------- */
  const canvas = document.getElementById("particles");
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    let raf = null;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    class P {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.6 + 0.4;
        this.vx = (Math.random() - 0.5) * 0.3;
        this.vy = (Math.random() - 0.5) * 0.3;
        this.alpha = Math.random() * 0.4 + 0.08;
        this.hue = 240 + Math.random() * 40; // indigo → violet range
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
      }
      draw() {
        ctx.fillStyle = `hsla(${this.hue}, 80%, 70%, ${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const seed = () => {
      const count = window.innerWidth < 768 ? 26 : 52;
      particles = Array.from({ length: count }, () => new P());
    };
    seed();
    window.addEventListener("resize", seed);

    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => { p.update(); p.draw(); });
      raf = requestAnimationFrame(frame);
    };
    frame();

    // Pause when the tab is hidden to save CPU.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = null;
      } else if (!raf) {
        frame();
      }
    });
  }

  /* ---------- Download tracking ---------- */
  function trackDownload() {
    if (typeof window.gtag === "function") {
      window.gtag("event", "download", {
        event_category: "engagement",
        event_label: "APK v1.0",
        value: 1,
      });
    }
  }
})();
