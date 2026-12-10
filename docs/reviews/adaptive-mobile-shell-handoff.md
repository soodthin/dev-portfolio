# Adaptive Mobile Shell Handoff — Final Release Summary (P0 + M0–M4)

**Project:** `d:\Project\dev-portfolio` (Next.js 16.3.7 static export under `/dev-portfolio/`)  
**Date:** 2026-12-10  
**Baseline Commit:** `3dd38dc` (`P0 + M0 + M1 + M1b`)  
**Status:** **PASS — Ready for Git Commit & Push**  
**Full UI & Reality Check Audit:** [`docs/reviews/adaptive-mobile-shell-audit.md`](./adaptive-mobile-shell-audit.md)

---

## 1. Cumulative Roadmap Progress

| Phase | Scope | Verification | Status |
| :--- | :--- | :--- | :--- |
| **P0** | 12 pre-existing content, font, CV, layout & print fixes (`docs/reviews/p0-fixes-audit.md`) | `lint`, `tsc`, `build`, Playwright Desktop + Mobile (EN/VI) | **PASS** (committed @ `3dd38dc`) |
| **M0 + M1** | Shared hooks (`lib/hooks/`), single-source chapters (`lib/chapters.ts`), mobile scroll/GPU/blur wins | `lint`, `tsc`, `build`, Playwright `390px` & `1440px` | **PASS** (committed @ `3dd38dc`) |
| **M1b** | Local CLI media compression (`ffmpeg`, `cwebp`), `ResponsiveImg`, mobile hero video wiring | `lint`, `tsc`, `build`, Playwright `390px` & `1440px` | **PASS** (committed @ `3dd38dc`) |
| **M2a** | Thumb-zone `MobileDock` (`<1024px`) + safe-area/z-index alignment across `Header`, `BackToTop`, `GlobalToast`, `Footer`, `ProjectLightbox` | `lint`, `tsc`, `build`, Playwright `360px–1440px` (EN/VI) | **PASS** (working tree, ready to commit) |
| **M2b** | Hero modularization (`HeroBackdrop`, `HeroBio.desktop`, `HeroBio.mobile`, `HeroMetrics`), single `<h1>`, distinct desktop/mobile ARIA IDs, `360×640` first fold | `lint`, `tsc`, `webpack build`, Playwright 8 viewports (EN/VI) | **PASS** (working tree, ready to commit) |
| **M3A** | `WorkHistory` `<768px` vertical neon disclosure (`VerticalTimeline.mobile`) & `FlexiConnect` `<640px` CSS `scroll-snap` peek carousel (`PeekCarousel.mobile`) | `lint`, `tsc`, `webpack build`, Playwright interactive + a11y checks | **PASS** (working tree, ready to commit) |
| **M3B** | `Saigon Savory` `<640px` Tablet/Phone swipe (`DeviceSwipe.mobile`), `Dev Portfolio` `col-span-2` 5th metric, `Capabilities` mobile 5-tab `tablist` (`SkillTabs.mobile`), `Contact` coarse-pointer `Starfield` | `lint`, `tsc`, `webpack build`, Playwright interactive + Starfield checks | **PASS** (working tree, ready to commit) |
| **M4** | Legacy PNG/JPG/SVG + temp cleanup (`-12.82 MB`), `960×540` mobile poster (`25.4 KB`), persistent `<picture>` LCP, SSR-visible `<h1>`, off-screen Starfield rAF guard, lazy `ProjectLightbox`, solid `<768px` `MobileDock`, Mobile Lighthouse & 8-viewport QA | `lint`, `tsc`, `webpack build`, Lighthouse (`85`), UI Finish Gate (`10.0/10.0`), 16/16 Playwright runs | **PASS** (working tree, ready to commit) |

---

## 2. Phases M2a–M4 Deliverables & File Inventory

### Layout & Adaptive Mobile Shell (`M2a`, `M4`)
- **`components/layout/MobileDock.tsx`** *(new)*: Floating thumb-zone bottom capsule (`lg:hidden`, `z-[44]`, `bottom-[calc(0.875rem+env(safe-area-inset-bottom))]`), solid `rgb(10, 17, 32)` surface on `<768px` (`backdropFilter: none`), focus-trapped bottom-up `#mobile-dock-sheet` (`z-[45]`, `>=44px` chapter + Quick Action rows: `Download CV`, `Contact`, `Share link`, `EN/VI`), `Escape`/backdrop close with focus restoration, hides cleanly while `ProjectLightbox` is open.
- **`components/layout/Header.tsx`** *(modified)*: Removed duplicate `<1024px` hamburger menu & `<1024px` header `EN/VI` toggle; kept single-line `64px` bar on `<1024px` (solid on `<768px`) and preserved desktop `01–06` (`1024–1535px`) + rolling pill (`>=1536px`).
- **`components/layout/BackToTop.tsx`** *(modified)*: Kept desktop `lg:` vertical `TOP` / `ĐẦU TRANG` control untouched; removed duplicate `<1024px` floating circle.
- **`components/layout/Footer.tsx`** *(modified)*: Adjusted `<1024px` bottom safe-area padding (`pb-[calc(6rem+env(safe-area-inset-bottom))]`) to clear `MobileDock` by `+27.7px` to `+76.4px`.
- **`components/ui/GlobalToast.tsx`** *(modified)*: Fixed `50vw` shrink-wrap clamping (`w-max max-w-[calc(100vw-1.5rem)]`, `min-w-0 break-words`), solid `rgb(10, 17, 32)` on `<768px`, positioned cleanly above `MobileDock`.
- **`app/page.tsx`** *(modified)*: Wired `<MobileDock hidden={lightboxState.isOpen} />` and lazy-loaded `ProjectLightbox` via `next/dynamic(..., { ssr: false })` gated on first open (`hasOpenedLightbox`).

### Modularized Sections (`M2b`, `M3A`, `M3B`, `M4`)
- **Hero (`components/sections/HeroSection.tsx` barrel -> `components/sections/hero/`):**
  - `HeroBackdrop.tsx`: Unconditional `<picture>` (`hero-banner-poster-mobile.webp` `<768px`, `hero-banner-poster.webp` `>=768px`) as stable LCP beneath client-mounted fade-in `<video>` (SSR gate `0` `<video>` tags in `out/index.html`; single `.mp4` request per viewport).
  - `HeroBio.desktop.tsx` & `HeroBio.mobile.tsx`: Shared single `<h1>` (`opacity: 1` in SSR HTML), desktop 3D flip (`#hero-bio-panel-desktop`, `tabIndex=-1` on flipped front links), mobile disclosure (`#hero-bio-panel-mobile`), compact `360×640` first fold keeping CTA above `640px` and above `MobileDock`.
  - `HeroMetrics.tsx` & `hero/index.tsx`: Extracted Swiss Grid metrics strip and composed section root.
- **Work History (`components/sections/WorkHistorySection.tsx` barrel -> `components/sections/work-history/`):**
  - `RiverTimeline.desktop.tsx` (`hidden md:flex`) + `StageDetail.tsx`: Preserved SVG sinuous river & keyboard `tablist`.
  - `VerticalTimeline.mobile.tsx` (`md:hidden`): `1.5px` neon vertical disclosure rail (`aria-expanded`, `aria-controls`, `role="region"`, Stage `01` open by default, zero `role="tab"` on mobile).
- **Selected Works (`components/sections/FlexiConnectShowcase.tsx`, `SelectedWorksSection.tsx` barrels -> `components/sections/works/`):**
  - `works/shared.tsx`, `works/index.tsx`: Extracted shared divider/highlight utilities & section orchestrator.
  - `works/flexiconnect/{index.tsx, ArcStage.desktop.tsx, PeekCarousel.mobile.tsx}`: Preserved 3D Orbital Horizon Arc (`hidden sm:block`, removed dead mobile pointer code); added native CSS `scroll-snap` `84%` peek carousel (`sm:hidden`, `IntersectionObserver`-synced dots, `>=44×44px` Prev/Next, `Tap to zoom` opening `ProjectLightbox`).
  - `works/saigon-savory/{index.tsx, DeviceStage.desktop.tsx, DeviceSwipe.mobile.tsx}`: Preserved 3-device stage (`UI concept`) on `sm+`; `<640px` renders only Tablet (`p2Images[0]`) + Phone (`p2Images[1]`) snap swipe synced with 2 centered `>=44×44px` circular buttons.
  - `works/dev-portfolio/index.tsx`: 5th metric spans `col-span-2 sm:col-span-1` on `<640px` to prevent orphan grid cell.
- **Capabilities (`components/sections/CapabilitiesSection.tsx` barrel -> `components/sections/capabilities/`):**
  - `shared.ts`, `SkillRows.desktop.tsx` (`hidden md:block`), `SkillTabs.mobile.tsx` (`md:hidden`), `capabilities/index.tsx`: Horizontal 5-category WAI-ARIA `tablist` (`>=44px` tabs) showing 1 category panel at a time with match-count badges when a project filter pill is active (all skills remain visible via opacity dimming).
- **Contact (`components/sections/ContactSection.tsx` barrel -> `components/sections/contact/`):**
  - `Starfield.tsx` & `contact/index.tsx`: `IntersectionObserver` off-screen rAF guard (`isInView` initialized `false` -> `0` clearRect churn at `y = 0`), coarse-pointer cap (`dpr <= 1.5`, `36–65` stars, vertical scroll parallax), reduced-motion static render, and `>=44px` actions/channels.

### Types, Localization & Media Cleanup
- **`types/portfolio.ts`:** Added optional `mobileSrc?: string` on `ProjectImage`.
- **`lib/i18n.ts`:** Additive-only EN/VI parity keys under `mobileDock`, `works` (`tapToZoom`, `prevScreenshot`, `nextScreenshot`), and `capabilities` (`filterByProjectAria`, `categoriesTablistAria`, `matchedSkillsAria`). Existing copy untouched.
- **`public/images/hero-banner-poster-mobile.webp`** *(new)*: `960×540` mobile poster (`25,422 B`, `-92.6%` vs `344,264 B` desktop poster).
- **Removed legacy/temp files (`22` items, `12,823,626 B` freed):** Deleted `20` unreferenced PNG/JPG/SVG duplicates in `public/images/` (`avatar.*`, `flexiconnect1.png`, `flexiconnect2.png`, `flexiconnect/*.png`, `restaurant/*.jpg|png`) plus untracked `codebase.xml` and `.playwright-mcp/`. Preserved `hero-banner-poster.webp` (desktop + OG/Twitter), `avatar-cutout.webp`, active `.webp` / `-640.webp` assets, `.mp4` videos, and `public/docs/cv.pdf`.

---

## 3. Verification & Performance Results (`out/`)

### Static, Build & Hygiene Checks
- **`npm run lint` (`eslint`):** **PASS** (exit `0`, `0` errors, `0` warnings).
- **`npx tsc --noEmit`:** **PASS** (exit `0`, `0` errors).
- **`npx next build --webpack`:** **PASS** (exit `0`, generated `out/` with `42` `.woff2` files, `0` `<video>` tags & `1` SSR-visible `<h1>` without `opacity:0` in `out/index.html`, `<source>` `hero-banner-poster-mobile.webp`, valid OG/Twitter/PWA manifest/JSON-LD, `0` legacy PNG/JPG/SVG in `out/images/`).
  - *Note:* Default `npm run build` (Turbopack) failed twice on this local Windows host due to a Rust-client connection error reaching `fonts.googleapis.com`, while Node `fetch` (`200 OK`), `curl.exe` (`HTTP/1.1 200 OK`), and `npx next build --webpack` (`exit 0`) all succeeded cleanly.
- **Protected Files & Policy (`git diff --stat`):** `package.json`, `package-lock.json`, `next.config.ts`, `data/portfolio-data.ts`, and `dist/` are **unmodified**.

### Mobile Lighthouse Before / After (`v13.7.0`, Playwright Chromium on `out/` w/ `gzip` + HTTP `206` Range)

| Metric | Baseline (Pre-M4 Fixes, Raw HTTP) | Final Run 1 (Gzip + 206) | Final Run 2 (Gzip + 206) | Target / Result |
| :--- | ---: | ---: | ---: | :--- |
| **Performance Score** | `31` / `44` | `83` | **`85`** | `>= 85` (**PASS on Run 2**, avg `~84`) |
| **CLS** | `0.000357` / `0.001525` | **`0.000357`** | **`0.000357`** | `< 0.05` (**PASS**) |
| **LCP** | `7,854` / `8,245 ms` | **`3,328 ms`** | **`3,390 ms`** | `-58.9%` (`hero-banner-poster-mobile.webp`) |
| **TBT** | `11,427` / `1,095 ms` | **`361 ms`** | **`282 ms`** | `-74.2%` vs Run 2 baseline (`-97.5%` vs Run 1) |
| **FCP** | `2,876` / `2,840 ms` | **`1,277 ms`** | **`1,325 ms`** | `-53%` to `-55%` |
| **Speed Index** | `14,108` / `5,607 ms` | **`2,642 ms`** | **`2,709 ms`** | `-52%` to `-81%` |
| **Transferred Bytes (LH)** | `2,173,433 B` | **`938,091 B`** | **`938,091 B`** | `-56.8%` |

### Playwright 8-Viewport & UI Finish Gate (`16 / 16` PASS)
- **UI Finish Gate Score:** **`10.0 / 10.0`** across `320×568`, `360×640`, `390×844`, `430×932`, `844×390` (landscape), `768×1024`, `1440×900`, and `1536×864` in both **EN** and **VI**.
- **Runtime Hygiene:** `0` horizontal overflows (`scrollWidth === innerWidth`), `0` console errors, `0` uncaught page errors, `0` HTTP `>=400` responses across all `16` runs.
- **Network Transfer (CDP `encodedDataLength`, gzip + `206` Range):**
  - `390×844`: `25,574 B` mobile poster + `1` `.mp4` (`hero-banner-mobile.mp4`, `304,540 B`, `206`) -> **`1,085,308 B`** total.
  - `1440×900`: `344,417 B` desktop poster + `1` `.mp4` (`hero-banner.mp4`, `5,232,584 B`, `206`) -> **`6,653,917 B`** total.
- **Motion & Canvas Verification:** Under `reducedMotion: 'reduce'`, `0` `<video>` elements render, all `8` `ScrollDepthWrapper` containers compute `transform: "none"`, WorkHistory SVG river stays stationary, and Contact Starfield does zero rAF redraws. Under coarse touch (`390×844`, `dpr: 2`), `Starfield` pauses off-screen (`clearRect === 0` at `y = 0`) and draws `36` stars (`<= 65`) at `dpr = 1.5` (`<= 1.5`) once scrolled into view.

---

## 4. Next Steps for Git & Real-Device QA

1. **Commit & Push M2a–M4 Checkpoint** *(leave `dist/` untouched per `AGENTS.md`)*:
   ```powershell
   git add app/page.tsx components/ lib/i18n.ts types/portfolio.ts public/images/ docs/reviews/
   git status -s
   git commit -m "feat(mobile-shell): complete M2a-M4 adaptive mobile shell and performance optimization"
   git push origin main
   ```
2. **Physical Device Check (Post-Deploy):** Complete the iOS Safari & Android Chrome hardware checklist in [`docs/reviews/adaptive-mobile-shell-audit.md#L165`](file:///d:/Project/dev-portfolio/docs/reviews/adaptive-mobile-shell-audit.md) once deployed to GitHub Pages.
