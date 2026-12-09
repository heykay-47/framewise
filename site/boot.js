"use strict";
// Runs before first paint so hero copy can start hidden for its entrance.
// styles.css reveals it after 3s if motion.js never takes over.
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("motion-ready");
}
