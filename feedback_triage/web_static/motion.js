// Small functional transitions for the review app, on the Web Animations API.
// The UI never depends on them: app.js decides when one runs (a real state
// change or a user action), and a browser without element.animate shows the
// final state at once.
(() => {
  "use strict";
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Reduced motion keeps a short opacity fade where it explains a change and drops movement.
  function play(element, frames, duration) {
    if (!element || typeof element.animate !== "function") return null;
    if (reduceQuery.matches) return element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
    return element.animate(frames, { duration, easing: EASE });
  }

  window.FrameMotion = {
    reveal(element) {
      play(element, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], 240);
    },
    swap(element) {
      play(element, [{ opacity: 0.4 }, { opacity: 1 }], 180);
    },
    pop(element) {
      play(element, [{ opacity: 0, transform: "scale(0.85)" }, { opacity: 1, transform: "none" }], 220);
    },
    alert(element) {
      play(element, [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }], 240);
    },
    stageDone(item) {
      if (!item) return;
      const fill = item.querySelector(".stage-fill");
      if (!fill || !fill.offsetParent) return;
      const rail = fill.parentElement;
      const axis = rail.offsetHeight > rail.offsetWidth ? "scaleY" : "scaleX";
      play(fill, [{ transform: `${axis}(0)` }, { transform: `${axis}(1)` }], 360);
    },
    dialogOpen(dialog) {
      play(dialog, [{ opacity: 0, transform: "translateY(8px) scale(0.98)" }, { opacity: 1, transform: "none" }], 200);
    },
    // Resolves once the dialog is closed. Exit is faster than entry.
    dialogClose(dialog) {
      if (!dialog.open) return Promise.resolve();
      if (dialog.closing) return dialog.closing;
      const animation = play(dialog, [{ opacity: 1 }, { opacity: 0, transform: "translateY(4px)" }], 140);
      const close = () => { dialog.closing = null; if (dialog.open) dialog.close(); };
      if (!animation) { close(); return Promise.resolve(); }
      dialog.closing = animation.finished.then(close, close);
      return dialog.closing;
    },
  };
})();
