"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ensureGsap, gsap, ScrollTrigger, useGSAP } from "./gsap";
import { destroyScroll, initScroll, startScroll, stopScroll } from "./scroll";
import { initIdle } from "./idle";
import { enterTransition, leaveTransition } from "./transition";

interface EngineProps {
  setup?: () => (() => void) | void;
}

const pageHooks = new Set<() => (() => void) | void>();
let pageCleanups: (() => void)[] = [];

function runPageHooks() {
  pageCleanups.forEach((fn) => fn());
  pageCleanups = [];
  pageHooks.forEach((hook) => {
    const cleanup = hook();
    if (typeof cleanup === "function") pageCleanups.push(cleanup);
  });
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export function onPage(fn: () => (() => void) | void): () => void {
  pageHooks.add(fn);
  return () => {
    pageHooks.delete(fn);
  };
}

export function Engine({ setup }: EngineProps) {
  const pathname = usePathname();
  const router = useRouter();
  const firstMountRef = useRef(true);
  const popRef = useRef(false);
  const navigatingRef = useRef(false);

  useEffect(() => {
    ensureGsap();
    initScroll();
    const stopIdle = initIdle();
    const stopSetup = setup?.();

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    const onPopState = () => {
      popRef.current = true;
    };

    const onClick = async (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>("a[href]");
      if (!link) return;
      if (
        link.hasAttribute("download") ||
        link.hasAttribute("data-no-transition") ||
        (link.target && link.target !== "_self")
      ) {
        return;
      }

      const rawHref = link.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      let url: URL;
      try {
        url = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname.startsWith("/recalla") || url.pathname.endsWith(".pdf")) return;

      const currentUrl = new URL(window.location.href);
      if (url.pathname === currentUrl.pathname && url.search === currentUrl.search) {
        if (url.hash) return;
        event.preventDefault();
        return;
      }

      event.preventDefault();
      if (navigatingRef.current) return;
      navigatingRef.current = true;
      popRef.current = false;

      const href = `${url.pathname}${url.search}${url.hash}`;
      stopScroll();

      try {
        router.prefetch(href);
        await leaveTransition();
        pageCleanups.forEach((fn) => fn());
        pageCleanups = [];
        router.push(href, { scroll: false });
      } catch {
        navigatingRef.current = false;
        startScroll();
      }
    };

    window.addEventListener("popstate", onPopState);
    document.addEventListener("click", onClick, true);

    return () => {
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onClick, true);
      pageCleanups.forEach((fn) => fn());
      pageCleanups = [];
      stopSetup?.();
      stopIdle();
      destroyScroll();
    };
  }, [router, setup]);

  useEffect(() => {
    ensureGsap();
    const isFirst = firstMountRef.current;
    firstMountRef.current = false;
    const isPop = popRef.current;
    popRef.current = false;

    if (!isFirst && !isPop) {
      window.scrollTo(0, 0);
    }

    runPageHooks();

    if (!isFirst) {
      void enterTransition(!isPop).finally(() => {
        navigatingRef.current = false;
        startScroll();
        const main = document.getElementById("main-content");
        if (main) {
          main.focus({ preventScroll: true });
        }
      });
    } else {
      startScroll();
    }
  }, [pathname]);

  return null;
}

export function usePage(
  effect: (context: gsap.Context, contextSafe?: gsap.ContextSafeFunc) => void | (() => void),
  scope?: React.RefObject<HTMLElement | null>,
  deps: unknown[] = [],
) {
  ensureGsap();
  useGSAP(
    (context, contextSafe) => {
      const cleanup = effect(context, contextSafe);
      return () => {
        if (typeof cleanup === "function") cleanup();
      };
    },
    { scope, dependencies: deps, revertOnUpdate: true },
  );
}
