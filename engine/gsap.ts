"use client";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";

let registered = false;

export function ensureGsap(): void {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip, CustomEase);
  CustomEase.create("portfolio.out", "M0,0 C0.16,1 0.3,1 1,1");
  CustomEase.create("portfolio.inOut", "M0,0 C0.76,0 0.24,1 1,1");
  gsap.defaults({ ease: "portfolio.out", duration: 0.85 });
  registered = true;
}

export { gsap, useGSAP, ScrollTrigger, SplitText, Flip, CustomEase };
