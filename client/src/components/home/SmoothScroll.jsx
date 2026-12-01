import { useEffect } from "react";
import Lenis from "lenis";

/* Smooth, inertia-based page scrolling.
   Mount once near the root: <SmoothScroll />

   - Mouse-wheel scrolling glides instead of jumping in steps.
   - Existing window.scrollTo({ behavior: "smooth" }) calls (menu links,
     buttons) are routed through the same engine.
   - Popups call window.__lenis.stop() / start() to lock the page behind them.
   - Skipped when the visitor prefers reduced motion.
   - Safety net: if the first downward wheel gesture does not move the page
     (for example because a global CSS rule makes another element scroll),
     smooth scrolling switches itself off and native scrolling takes over,
     so the page can never get stuck. */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const style = document.createElement("style");
    style.textContent = `
      html.lenis, html.lenis body { height: auto; }
      .lenis.lenis-smooth { scroll-behavior: auto !important; }
      .lenis.lenis-smooth [data-lenis-prevent] { overscroll-behavior: contain; }
      .lenis.lenis-stopped { overflow: hidden; }
    `;
    document.head.appendChild(style);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    window.__lenis = lenis;

    let raf = 0;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // Route smooth programmatic scrolls (menu links, buttons) through Lenis.
    // Only "smooth" calls are intercepted; instant calls pass straight through.
    const nativeScrollTo = window.scrollTo.bind(window);
    window.scrollTo = (arg1, arg2) => {
      if (
        arg1 &&
        typeof arg1 === "object" &&
        arg1.behavior === "smooth" &&
        typeof arg1.top === "number"
      ) {
        lenis.scrollTo(Math.max(0, arg1.top), { duration: 1.4 });
        return;
      }
      nativeScrollTo(arg1, arg2);
    };

    let destroyed = false;
    let checked = false;

    function teardown() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.scrollTo = nativeScrollTo;
      lenis.destroy();
      delete window.__lenis;
      style.remove();
    }

    // Safety net: make sure smooth scrolling really moves the page.
    function onWheel(e) {
      if (checked || e.deltaY <= 0) return;

      const before = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max < 40 || before >= max - 2 || lenis.isStopped) return;

      checked = true;
      setTimeout(() => {
        if (Math.abs(window.scrollY - before) < 1) {
          console.warn(
            "[SmoothScroll] The page did not move, switching back to native scrolling."
          );
          teardown();
        }
      }, 400);
    }

    window.addEventListener("wheel", onWheel, { passive: true });

    return teardown;
  }, []);

  return null;
}