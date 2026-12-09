// Motion for the review app. Every helper is a no-op without GSAP, so the UI
// never depends on animation to show or enable anything. app.js decides when a
// helper runs (first appearance, a real state change, or a user action); this
// file only decides how it looks.
(() => {
  "use strict";
  const gsap = window.gsap;
  const root = document.documentElement;
  // power4.out is cubic-bezier(0.22, 1, 0.36, 1), the --ease-out token.
  const EASE = "power4.out";
  let reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (gsap) {
    gsap.defaults({ ease: EASE, overwrite: "auto" });
    gsap.matchMedia().add({ reduce: "(prefers-reduced-motion: reduce)", full: "(prefers-reduced-motion: no-preference)" }, (context) => {
      reduce = Boolean(context.conditions.reduce);
    });
  }

  const list = (targets) => Array.from(targets || []).filter(Boolean);
  const full = () => Boolean(gsap) && !reduce;
  const settle = { clearProps: "opacity,transform,visibility" };

  // Reduced motion keeps a short opacity fade where it explains a change and drops movement.
  function fadeIn(targets) {
    if (!gsap || !list(targets).length) return;
    gsap.fromTo(list(targets), { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none", ...settle });
  }

  function enter(targets, from, to) {
    if (!gsap) return;
    if (reduce) { fadeIn(targets); return; }
    if (!list(targets).length) return;
    gsap.fromTo(list(targets), from, { ...to, ...settle });
  }

  const motion = {
    intro(targets) {
      const items = list(targets);
      const done = () => root.classList.remove("motion-ready");
      if (!gsap || !items.length) { done(); return; }
      root.classList.add("motion-ready");
      window.setTimeout(done, 1500);
      if (reduce) { gsap.fromTo(items, { opacity: 0 }, { opacity: 1, duration: 0.2, onComplete: done, ...settle }); return; }
      gsap.fromTo(items, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, onComplete: done, ...settle });
    },

    reveal(element) {
      enter([element], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 });
    },

    stagger(targets) {
      enter(targets, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.32, stagger: { each: 0.04, amount: 0.28 } });
    },

    drawMarkers(pins) {
      if (!full() || !list(pins).length) return;
      gsap.fromTo(list(pins), { opacity: 0, scaleY: 0.3, transformOrigin: "50% 100%" }, { opacity: 1, scaleY: 1, duration: 0.32, stagger: 0.035, delay: 0.1, ...settle });
    },

    swap(element) {
      if (!gsap) return;
      if (reduce) { fadeIn([element]); return; }
      gsap.fromTo(element, { opacity: 0.35, y: 6 }, { opacity: 1, y: 0, duration: 0.22, ...settle });
    },

    pop(element) {
      if (!element) return;
      if (!full()) { fadeIn([element]); return; }
      gsap.fromTo(element, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.2)", ...settle });
    },

    alert(element) {
      if (!element) return;
      if (!full()) { fadeIn([element]); return; }
      gsap.fromTo(element, { x: 0 }, { keyframes: { x: [0, -7, 6, -4, 2, 0] }, duration: 0.36, ease: "none", ...settle });
    },

    stageDone(item) {
      if (!full() || !item) return;
      const fill = item.querySelector(".stage-fill");
      const node = item.querySelector(".stage-node");
      if (node) gsap.fromTo(node, { scale: 0.6 }, { scale: 1, duration: 0.3, ease: "back.out(2.5)", ...settle });
      if (fill && fill.offsetParent) {
        const rail = fill.parentElement;
        const axis = rail.offsetHeight > rail.offsetWidth ? "scaleY" : "scaleX";
        gsap.fromTo(fill, { [axis]: 0 }, { [axis]: 1, duration: 0.4, ease: "power3.inOut", ...settle });
      }
    },

    dialogOpen(dialog) {
      enter([dialog], { opacity: 0, scale: 0.96, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.26 });
    },

    // Resolves once the dialog is closed. Exit is faster than entry.
    dialogClose(dialog) {
      if (!dialog.open) return Promise.resolve();
      if (dialog.closing) return dialog.closing;
      const close = () => { dialog.closing = null; if (dialog.open) dialog.close(); if (gsap) gsap.set(dialog, settle); };
      if (!gsap) { close(); return Promise.resolve(); }
      const vars = reduce ? { opacity: 0, duration: 0.12, ease: "none" } : { opacity: 0, scale: 0.97, y: 6, duration: 0.16, ease: "power2.out" };
      dialog.closing = new Promise((resolve) => gsap.to(dialog, { ...vars, overwrite: true, onComplete: () => { close(); resolve(); } }));
      return dialog.closing;
    },
  };

  window.FrameMotion = motion;
})();
