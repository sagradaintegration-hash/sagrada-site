/* SAGRADA — motion.js
   Applied motion, never required: html.js gates every effect in CSS,
   and prefers-reduced-motion disables all of it. Without this file the
   site is fully readable — these are the only enhancements.

   1. Scroll reveals  — .reveal gets .in-view; stagger via --reveal-delay
   2. Quote rules     — .quote-card gets .in-view (rules draw outward)
   3. Parallax        — [data-parallax] shifts at <=0.15 scroll ratio
   4. Sage pulse text — [data-pulse-words] crossfades a short word cycle
   5. Sticky nav tint — header gains .scrolled past the hero            */

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduced && "IntersectionObserver" in window) {
  /* reveals + quote-card rules */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      // stagger siblings that share a parent marked data-stagger
      if (el.parentElement && el.parentElement.hasAttribute("data-stagger")) {
        const kids = Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal"));
        el.style.setProperty("--reveal-delay", `${kids.indexOf(el) * 75}ms`);
      }
      el.classList.add("in-view");
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  document.querySelectorAll(".reveal, .quote-card").forEach((el) => io.observe(el));

  /* parallax — translateY at a gentle ratio, rAF-throttled, no scroll-jacking */
  const px = Array.from(document.querySelectorAll("[data-parallax]"));
  if (px.length) {
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      px.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const ratio = Math.min(0.15, parseFloat(el.dataset.parallax) || 0.1);
        const offset = (r.top + r.height / 2 - vh / 2) * -ratio;
        el.style.setProperty("--py", `${offset.toFixed(1)}px`);
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }
}

/* Sage pulse word cycle (also off under reduced motion) */
document.querySelectorAll("[data-pulse-words]").forEach((el) => {
  if (reduced) return;
  const words = el.dataset.pulseWords.split("|");
  let i = 0;
  el.style.transition = "opacity 600ms ease";
  setInterval(() => {
    el.style.opacity = "0";
    setTimeout(() => {
      i = (i + 1) % words.length;
      el.textContent = words[i];
      el.style.opacity = "1";
    }, 600);
  }, 4000);
});

/* 3D tilt — [data-tilt] elements lean toward the pointer (max deg = attribute
   value). Desktop pointers only; off under reduced motion; cleared on leave so
   the CSS transition settles the card back. */
const finePointer = window.matchMedia("(pointer: fine)").matches;
if (finePointer && !reduced) {
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    const max = parseFloat(el.dataset.tilt) || 3;
    const lift = el.classList.contains("rung") ? " translateY(-2px)" : "";
    let raf = null;
    el.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform =
          `perspective(1000px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)${lift}`;
        raf = null;
      });
    });
    el.addEventListener("pointerleave", () => {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      el.style.transform = "";
    });
  });

  /* hero depth — image plane and text plane drift at different rates with the
     pointer, giving the hero real depth without moving layout. */
  document.querySelectorAll(".hero.s-media").forEach((hero) => {
    const media = hero.querySelector(".media");
    const wrap = hero.querySelector(".wrap");
    if (!media || !wrap) return;
    let raf = null;
    hero.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        media.style.transform = `translate3d(${(x * -14).toFixed(1)}px, ${(y * -10).toFixed(1)}px, 0)`;
        wrap.style.transform = `translate3d(${(x * 7).toFixed(1)}px, ${(y * 5).toFixed(1)}px, 0)`;
        raf = null;
      });
    });
    hero.addEventListener("pointerleave", () => {
      if (raf) { cancelAnimationFrame(raf); raf = null; }
      media.style.transform = "";
      wrap.style.transform = "";
    });
  });
}

/* nav tint after the hero — cheap, and harmless without JS */
const header = document.querySelector(".site-header");
if (header) {
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
