import localFont from "next/font/local";

export const geist = localFont({
  src: [
    { path: "./fonts/geist-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/geist-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/geist-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-geist",
  display: "swap",
});

export const instrumentSerif = localFont({
  src: [
    { path: "./fonts/instrument-serif-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const geistMono = localFont({
  src: [
    { path: "./fonts/geist-mono-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/geist-mono-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-geist-mono",
  display: "swap",
});
