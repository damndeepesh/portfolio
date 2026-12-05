---
name: Deepesh Gupta Portfolio — Linear Midnight & Geist Design System
source: https://github.com/VoltAgent/awesome-design-md (adapted from `design-md/linear.app/DESIGN.md` + `design-md/vercel/DESIGN.md`)
---

# Portfolio Design System (`DESIGN.md`)

Built directly from **VoltAgent/awesome-design-md** — pairing **Linear (`design-md/linear.app/DESIGN.md`)**'s deep midnight obsidian ladder, crisp slate hairlines, and single lavender-indigo voltage (`#5E6AD2` / `#828FFF`) with **Geist + Geist Mono** precision engineering typography and clean architectural light-mode porcelain surfaces.

## 1. Visual Thesis
Focused software-craft engineering portfolio: crisp `#08090A` midnight dark mode (`#FFFFFF` / `#F5F6F7` architectural light mode), 1px hairline separation (`#23252A` dark / `#E5E7EC` light), zero blurry elevation shadows, Geist medium display headings (`500`) with measured negative tracking (`-0.04em`), Geist Mono tabular metadata, Instrument Serif italic accents sparingly on numerals, and Linear lavender-indigo (`#5E6AD2` graphic / `#828FFF` dark ink / `#4C58C6` light ink) as the single chromatic signal.

## 2. Color Tokens

### Light Mode (Porcelain Slate & Linear Indigo)
| Role | Hex | Usage |
|---|---|---|
| `--ground` | `#FFFFFF` | Clean architectural primary canvas |
| `--surface` | `#F5F6F7` | Alternating band fill (About, Skills, Footer) |
| `--elevated` | `#FFFFFF` | Skill tags, header toggles, cards |
| `--ink` | `#111216` | Display headings, primary CTAs |
| `--muted` | `#555A66` | Body paragraphs (~6.9:1 contrast) |
| `--subtle` | `#686E7A` | Section indices & mono labels (~5.0:1 AA contrast) |
| `--line` | `#E5E7EC` | 1px structural dividers |
| `--line-ui` | `#CCD0DB` | Secondary button & toggle borders |
| `--accent` | `#4C58C6` | Accessible indigo text links & filled buttons (~5.9:1 on white) |
| `--accent-brand` | `#5E6AD2` | Linear lavender-indigo dots, focus rings, scrollbar & pixels |
| `--accent-ink` | `#FFFFFF` | Text on filled accent actions |
| `--accent-soft` | `rgba(94, 106, 210, 0.10)` | Subtle backdrop radial field |

### Dark Mode (Linear Midnight Obsidian & Lavender)
| Role | Hex | Usage |
|---|---|---|
| `--ground` | `#08090A` | Deep midnight canvas |
| `--surface` | `#0F1011` | Charcoal panel band surface |
| `--elevated` | `#18191A` | Raised containers & static skill tags |
| `--ink` | `#F7F8F8` | Linear crisp silver-white primary text |
| `--muted` | `#9EA4B0` | Secondary body prose (>7.5:1 contrast) |
| `--subtle` | `#757A85` | Monospace timestamps & counters (~4.8:1 AA) |
| `--line` | `#23252A` | Linear hairline border |
| `--line-ui` | `#34343A` | Strong interactive border |
| `--accent` | `#828FFF` | Accessible bright lavender on dark (~6.8:1 AA) |
| `--accent-brand` | `#5E6AD2` | Signature Linear mark, pixel dots & progress track |
| `--accent-ink` | `#FFFFFF` | Contrast text on filled indigo buttons |
| `--accent-soft` | `rgba(94, 106, 210, 0.15)` | Radial midnight field |

## 3. Typography
- **Display & Body Sans (`Geist` 400, 500, 600):** Monumental hero & section titles at `500` medium with `-0.03em` to `-0.04em` tracking.
- **Monospace (`Geist Mono` 400, 500):** Tabular telemetry, experience periods, project index counters.
- **Editorial Serif (`Instrument Serif` 400 / Italic):** Reserved for numeric callouts (`01`–`05`, proof metrics, italic emphasis).

## 4. Controls & Interactive Elements
- **`8px` (`rounded-lg`) Buttons & Toggles:** Consistent across Hero CTAs, Case Study actions, Footer copy/mail buttons, `404` return link, `ThemeToggle`, and `SoundToggle`.
- **Interactive Signatures Preserved:** Stacked hairline `ProjectIndex`, separate `#experience` & `#skills`, `BootLoader` `#08090A`/`#5E6AD2` pixel dissolve, Bayer `ThemeWave`, fluid swirl `FooterPixelWordmark`, chrome-free `404`, and `lib/haptics.ts` Web Audio feedback.
