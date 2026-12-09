"use strict";
// Page choreography. app.js renders the content and calls the hooks below;
// every hook is optional decoration, so a missing GSAP leaves the page static.
(function () {
  const root = document.documentElement;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const hooks = { dataReady() {}, detailChanged() {}, approved() {} };
  window.FramewiseMotion = hooks;

  if (!gsap || !ScrollTrigger) {
    root.classList.remove("motion-ready");
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add("motion-on");

  const MOTION = "(prefers-reduced-motion: no-preference)";
  const PINNED = "(prefers-reduced-motion: no-preference) and (min-width: 960px) and (min-height: 760px)";
  const STACKED = "(prefers-reduced-motion: no-preference) and (max-width: 959px), (prefers-reduced-motion: no-preference) and (max-height: 759px)";
  const q = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
  // Add a tween only when its target exists, so optional parts stay optional.
  const step = (tl, targets, from, to, at) => {
    const list = [].concat(targets).filter(Boolean).flatMap((t) => (t instanceof Element ? [t] : Array.from(t)));
    if (list.length) tl.fromTo(list, from, to, at);
    return tl;
  };
  const canMove = () => window.matchMedia(MOTION).matches;
  const format = (value, kind) => (typeof window.formatCount === "function" ? window.formatCount(value, kind) : String(Math.round(value)));

  gsap.defaults({ ease: "expo.out", duration: 0.8 });

  let heroTimeline = null;
  const mm = gsap.matchMedia();

  /* ---------- Hero entrance: one wave, headline leads ---------- */
  mm.add(MOTION, () => {
    const tl = gsap.timeline();
    tl.fromTo(".hero .eyebrow", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0)
      .fromTo(".hero-title .line-inner", { autoAlpha: 0, yPercent: 110 }, { autoAlpha: 1, yPercent: 0, duration: 1.1, stagger: (i) => [0.08, 0.2, 0.29][i] || i * 0.1 }, 0)
      .fromTo(".hero-sub", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.45)
      .fromTo(".hero-ctas", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.56)
      .fromTo(".hero-note", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 0.7)
      .fromTo(".reel", { autoAlpha: 0, y: 36, scale: 0.985 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.2 }, 0.5)
      .fromTo(".hero-glow", { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 1.8, ease: "power2.out" }, 0);
    heroTimeline = tl;
    return () => {
      heroTimeline = null;
      root.classList.remove("motion-ready");
    };
  });

  /* ---------- Section heads and cards reveal once on scroll ---------- */
  mm.add(MOTION, () => {
    for (const head of q(".section-head")) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: head, start: "top 85%", once: true } });
      step(tl, head.querySelector(".eyebrow"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0);
      step(tl, head.querySelector(".section-title"), { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.05);
      step(tl, head.querySelector(".section-lede"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.18);
    }

    gsap.set(".route-card", { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(".route-card", {
      start: "top 88%",
      once: true,
      onEnter: (cards) => gsap.to(cards, { autoAlpha: 1, y: 0, duration: 0.9, stagger: { each: 0.1, ease: "power1.in" }, overwrite: true, clearProps: "transform" }),
    });

    for (const group of q(".number-group")) {
      const cells = q(".number-grid > div", group);
      gsap.timeline({ scrollTrigger: { trigger: group, start: "top 85%", once: true } })
        .fromTo(group.querySelector("h3"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 0)
        .fromTo(cells, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: { each: 0.09, ease: "power1.in" } }, 0.05);
    }
    for (const node of q(".count")) {
      const target = Number(node.dataset.count);
      if (!Number.isFinite(target)) continue;
      ScrollTrigger.create({
        trigger: node,
        start: "top 90%",
        once: true,
        onEnter: () => {
          const counter = { value: 0 };
          node.textContent = format(0, node.dataset.format);
          gsap.to(counter, {
            value: target,
            duration: 1.6,
            ease: "power3.out",
            onUpdate: () => { node.textContent = format(counter.value, node.dataset.format); },
            onComplete: () => { node.textContent = format(target, node.dataset.format); },
          });
        },
      });
    }

    gsap.timeline({ scrollTrigger: { trigger: ".replay-top", start: "top 85%", once: true } })
      .fromTo(".player-panel", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 0)
      .fromTo(".analysis-panel", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.1 }, 0.1);
    gsap.timeline({ scrollTrigger: { trigger: ".review-layout", start: "top 85%", once: true } })
      .fromTo(".review-queue", { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 1 }, 0)
      .fromTo(".review-detail", { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.08);
  });

  /* ---------- Story: pinned and scrubbed on large screens ---------- */
  mm.add(PINNED, () => {
    const story = document.querySelector(".story");
    const steps = q(".story-step", story);
    const texts = steps.map((step) => step.querySelector(".story-text"));
    const cards = steps.map((step) => step.querySelector(".story-card"));
    story.classList.add("story-pinned");

    gsap.set(cards.slice(1), { autoAlpha: 0, y: 40, scale: 0.97 });
    gsap.set(texts.slice(1), { opacity: 0.75 });
    gsap.set(".story-rail-fill", { scaleY: 0 });
    gsap.set(q(".route-bars li", story), { "--grow": 0 });

    const tl = gsap.timeline({
      defaults: { ease: "power2.inOut", duration: 0.5 },
      scrollTrigger: {
        trigger: story,
        start: "top top",
        end: () => `+=${(steps.length - 1) * window.innerHeight * 0.75}`,
        pin: true,
        scrub: 0.6,
        snap: { snapTo: "labels", inertia: false, duration: { min: 0.2, max: 0.6 }, delay: 0.1, ease: "power1.inOut" },
        invalidateOnRefresh: true,
      },
    });
    tl.addLabel("step0", 0);
    tl.to(".story-rail-fill", { scaleY: 1, ease: "none", duration: steps.length - 1 }, 0);
    for (let i = 1; i < steps.length; i += 1) {
      const at = i - 1 + 0.25;
      tl.to(cards[i - 1], { autoAlpha: 0, y: -40, scale: 0.97 }, at)
        .to(cards[i], { autoAlpha: 1, y: 0, scale: 1, ease: "power3.out" }, at + 0.15)
        .to(texts[i - 1], { opacity: 0.75, duration: 0.4 }, at)
        .to(texts[i], { opacity: 1, duration: 0.4 }, at + 0.1);
      const bars = q(".route-bars li", cards[i]);
      if (bars.length) tl.to(bars, { "--grow": 1, duration: 0.45, stagger: 0.08, ease: "power3.out" }, at + 0.35);
      tl.addLabel(`step${i}`, i);
    }

    return () => story.classList.remove("story-pinned");
  });

  /* ---------- Story: stacked reveal on small screens ---------- */
  mm.add(STACKED, () => {
    gsap.fromTo(".story-rail-fill", { scaleY: 0 }, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger: ".story-stage", start: "top 70%", end: "bottom 70%", scrub: 0.5 },
    });
    for (const step of q(".story-step")) {
      const bars = q(".route-bars li", step);
      const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 82%", once: true } })
        .fromTo(step.querySelector(".story-text"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0 }, 0)
        .fromTo(step.querySelector(".story-card"), { autoAlpha: 0, y: 32 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.1);
      if (bars.length) tl.fromTo(bars, { "--grow": 0 }, { "--grow": 1, duration: 0.7, stagger: 0.08, ease: "power3.out" }, 0.35);
    }
  });

  // Smooth in-page links. CSS scroll-behavior would fight ScrollTrigger's snap.
  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
    const target = document.getElementById(link.getAttribute("href").slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: canMove() ? "smooth" : "auto", block: "start" });
    history.replaceState(null, "", link.getAttribute("href"));
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());

  /* ---------- Hooks called by app.js ---------- */
  let dataMedia = null;

  hooks.dataReady = () => {
    if (dataMedia) dataMedia.revert();
    dataMedia = gsap.matchMedia();
    dataMedia.add(MOTION, () => {
      const markers = q(".reel-marker");
      const findings = q(".reel-finding");
      const playhead = document.querySelector(".reel-playhead");
      const sweep = 2.8;
      gsap.set(markers, { opacity: 0.22, scaleY: 0.35, transformOrigin: "50% 100%" });
      gsap.set(findings, { autoAlpha: 0.3, x: -8 });
      const reel = gsap.timeline({ paused: true });
      reel.fromTo(playhead, { autoAlpha: 1, xPercent: 0 }, { xPercent: 100, duration: sweep, ease: "power1.inOut" }, 0);
      markers.forEach((marker) => {
        const at = Number(marker.style.getPropertyValue("--at")) || 0;
        const time = inverseInOut(at) * sweep;
        reel.to(marker, { opacity: 1, scaleY: 1, duration: 0.5, ease: "back.out(2.2)" }, time);
        const finding = findings.find((row) => row.dataset.index === marker.dataset.index);
        if (finding) reel.to(finding, { autoAlpha: 1, x: 0, duration: 0.6 }, time);
      });
      reel.to(playhead, { autoAlpha: 0, duration: 0.5, ease: "power1.out" }, sweep);
      const wait = heroTimeline ? Math.max(0, 1.1 - heroTimeline.time()) : 0.2;
      const start = gsap.delayedCall(wait, () => reel.play());

      const replayMarkers = q(".timeline-marker");
      gsap.fromTo(replayMarkers, { scaleX: 0, transformOrigin: "0% 50%" }, {
        scaleX: 1,
        duration: 0.9,
        stagger: { each: 0.12, ease: "power1.in" },
        clearProps: "transform",
        scrollTrigger: { trigger: ".timeline-track", start: "top 92%", once: true },
      });
      return () => { start.kill(); reel.kill(); };
    });
    ScrollTrigger.refresh();
  };

  // Where a power1.inOut playhead reaches a fraction of the track, so a marker
  // lights the moment the line crosses it.
  function inverseInOut(progress) {
    const ease = gsap.parseEase("power1.inOut");
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i += 1) {
      const mid = (lo + hi) / 2;
      if (ease(mid) < progress) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  hooks.detailChanged = (detail) => {
    if (!detail || !canMove()) return;
    gsap.fromTo(detail, { opacity: 0.2, y: 6 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out", overwrite: true, clearProps: "opacity,transform" });
  };

  hooks.approved = (preview) => {
    if (!preview || !canMove()) return;
    const card = preview.querySelector(".issue-card");
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .fromTo(preview.querySelector(".preview-lede"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0)
      .fromTo(card, { autoAlpha: 0, y: -10, scaleY: 0.9, transformOrigin: "50% 0%" }, { autoAlpha: 1, y: 0, scaleY: 1, duration: 0.8, clearProps: "transform" }, 0.06)
      .fromTo(card.children, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.08 }, 0.2)
      .fromTo(preview.querySelector(".publish-note"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.32);
  };
})();
