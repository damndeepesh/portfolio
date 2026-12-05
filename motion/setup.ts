"use client";

import { ensureGsap, gsap } from "@/engine/gsap";
import { isTouch, prefersReducedMotion, ease } from "@/engine/env";
import { onScroll } from "@/engine/scroll";
import { onPage } from "@/engine/next";
import { triggerHaptic, type HapticPattern } from "@/lib/haptics";

export function setupMotion(): () => void {
  ensureGsap();

  // 1. Global tactile haptics across all interactive controls & links
  const onPointerDown = (event: PointerEvent) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      "a, button, [role='button'], [role='switch'], [data-haptic]",
    );
    if (!target || target.hasAttribute("disabled")) return;

    const custom = target.dataset.haptic;
    // ThemeToggle and explicit copy buttons trigger their own specialized patterns
    if (custom === "manual") return;

    const pattern: HapticPattern =
      (custom as HapticPattern | undefined) ??
      (target.matches("[data-fill], button[type='submit']") ? "heavy" : "tap");
    triggerHaptic(pattern, target, event.clientX, event.clientY);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      "a, button, [role='button'], [role='switch']",
    );
    if (!target || target.hasAttribute("disabled")) return;
    if (target.dataset.haptic === "manual") return;
    triggerHaptic("tap", target);
  };

  document.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("keydown", onKeyDown, { passive: true });

  // 2. Top scroll progress hairline
  const unsubScroll = onScroll(({ y, progress }) => {
    const bar = document.getElementById("scroll-progress");
    if (bar) {
      gsap.set(bar, { scaleX: progress });
    }
    document.documentElement.classList.toggle("is-scrolled", y > 24);
  });

  // 3. Pointer-origin fill buttons ([data-fill]) on fine pointers + focus-visible
  const unsubButtons = onPage(() => {
    if (isTouch() || prefersReducedMotion()) return;

    const cleanups: (() => void)[] = [];
    const buttons = document.querySelectorAll<HTMLElement>("[data-fill]");

    buttons.forEach((btn) => {
      const fill = btn.querySelector<HTMLElement>(".btn__fill");
      if (!fill) return;

      let closed = true;
      const pointFrom = (e: PointerEvent) => {
        const rect = btn.getBoundingClientRect();
        return `${e.clientX - rect.left}px ${e.clientY - rect.top}px`;
      };

      const open = (origin: string) => {
        if (closed) {
          gsap.set(fill, { clipPath: `circle(0% at ${origin})` });
        }
        closed = false;
        btn.classList.add("is-filled");
        gsap.to(fill, {
          clipPath: `circle(155% at ${origin})`,
          duration: 0.5,
          ease: ease.soft,
          overwrite: true,
        });
      };

      const close = (origin: string) => {
        btn.classList.remove("is-filled");
        gsap.to(fill, {
          clipPath: `circle(0% at ${origin})`,
          duration: 0.4,
          ease: ease.soft,
          overwrite: true,
          onComplete: () => {
            closed = true;
          },
        });
      };

      const onEnter = (e: PointerEvent) => open(pointFrom(e));
      const onLeave = (e: PointerEvent) => close(pointFrom(e));
      const onFocus = () => {
        if (btn.matches(":focus-visible")) open("50% 50%");
      };
      const onBlur = () => close("50% 50%");

      btn.addEventListener("pointerenter", onEnter);
      btn.addEventListener("pointerleave", onLeave);
      btn.addEventListener("focus", onFocus);
      btn.addEventListener("blur", onBlur);

      cleanups.push(() => {
        btn.removeEventListener("pointerenter", onEnter);
        btn.removeEventListener("pointerleave", onLeave);
        btn.removeEventListener("focus", onFocus);
        btn.removeEventListener("blur", onBlur);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  });

  return () => {
    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("keydown", onKeyDown);
    unsubScroll();
    unsubButtons();
  };
}
