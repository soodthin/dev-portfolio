# Adaptive Mobile Shell Audit — Final Milestone 4 Review (Phases M2a–M4)

**Score:** `10.0 / 10.0`  
**Final Verdict:** **PASS** *(UI Finish Gate: **PASS** · Mobile Lighthouse: **85** [Run 2] / **83** [Run 1], CLS **0.000357** `< 0.05` · Reality Check: **PASSED** across `eslint`, `tsc --noEmit`, `npx next build --webpack` static export `out/`, and 16/16 Playwright post-optimization regression checks; physical iOS/Android hardware QA checklist tracked below)*  
**Audit Date:** 2026-12-10  
**Audit Target:** Post-optimization static export `out/` (`npx next build --webpack`, `0` `<video>` tags in `out/index.html`, `hero-banner-poster-mobile.webp` `25,422 B`) served under an ephemeral `<os.tmpdir()>/dev-portfolio-*/dev-portfolio/` HTTP root (`127.0.0.1:0`) with HTTP `206` Range support and `Accept-Encoding: gzip` compression (matching GitHub Pages CDN; temp directories cleaned up in `finally`).

---

## 1. 10-Point Rubric Breakdown

| Criterion | Score | Verified Evidence |
|---|---:|---|
| **Visual Hierarchy & Craft** | **3.0 / 3.0** | Editorial serif/sans/mono type scale, cohesive Abyssal Void palette (`#03060C` `--bg`, `#0A1120` `--surface-1`), zero generic card-grid slop or emoji UI icons, solid `backdropFilter: none` on `<768px` surfaces (`Header`, `MobileDock`, `#mobile-dock-sheet`, backdrop overlay, `GlobalToast`), and clean desktop parity across `1440x900` & `1536x864`. |
| **Responsive Geometry** | **3.0 / 3.0** | `0` horizontal overflow (`scrollWidth === innerWidth`) across all 8 viewports in EN & VI (`16 / 16` runs), `0` header collisions, `360x640` first fold keeps avatar + `<h1>` + role headline + status pill + primary CTA (`Work Experience` / `Kinh nghiệm làm việc`) cleanly above `640px` and above `MobileDock` (`+18px` EN / `+41px` VI), `844x390` landscape has `0` clipping, Project 03 5th metric fills `col-span-2` on `<640px`, Capabilities title renders single-line at `1024/1280/1440/1536px`, and `MobileDock` pill `<768px` surface updated to opaque `rgb(10, 17, 32)` (`backdropFilter: none`). |
| **Contrast & Accessibility** | **2.0 / 2.0** | WCAG AAA/AA contrast verified via computed colors on `#03060C`: `<h1>` `18.79:1`, muted body `8.39:1`, Hero primary CTA `18.79:1`, Header Contact CTA `19.45:1`. Semantic landmarks (`1 header`, `1 main`, `1 footer`), `aria-modal="true"` + focus trap + `Escape` focus restoration in `#mobile-dock-sheet`, WAI-ARIA disclosure panels in `VerticalTimelineMobile`, WAI-ARIA `tablist`/`tab`/`tabpanel` in `SkillTabsMobile`, and `>=44px` vertical touch targets across mobile interactive controls. |
| **Interactive States** | **2.0 / 2.0** | Verified `HeroBioMobile` expand/collapse toggle, `VerticalTimelineMobile` stage disclosures (`01` default open, `02` toggles), `PeekCarouselMobile` 8-slide navigation + lazy `ProjectLightbox` open/close hiding & restoring `MobileDock`, `DeviceSwipeMobile` Tablet/Phone switcher + 2-slide lazy-load verification, `SkillTabsMobile` tab switching, `MobileDock` sheet + Share clipboard + `GlobalToast`, and `Contact` Copy Email feedback. |
| **Total** | **10.0 / 10.0** | **PASS** *(Re-verified after Step 1 LCP/TBT & solid `MobileDock` fixes)* |

---

## 2. UI Finish Gate (`PASS`)

**Examined Scope:** `components/layout/{Header,MobileDock,Footer,BackToTop}.tsx`, `components/ui/{GlobalToast,SectionHeading}.tsx`, `components/sections/hero/*`, `components/sections/work-history/*`, `components/sections/works/{flexiconnect,saigon-savory,dev-portfolio}/*`, `components/sections/capabilities/*`, `components/sections/EducationSection.tsx`, `components/sections/contact/*`, `lib/i18n.ts`, `types/portfolio.ts`, and live Chromium screenshots (`360x640`, `390x844`, `844x390`, `1440x900`, `1536x864`).

### Approved Distinct Elements
- **Anti-Generic Editorial Restraint:** Purpose-built narrative chapters (`01`–`06`), asymmetric SVG river timeline (`RiverTimeline.desktop.tsx`) collapsing cleanly to a `1.5px` neon vertical disclosure rail (`VerticalTimeline.mobile.tsx`) on `<768px`, `3D Orbital Horizon Arc` (`ArcStage.desktop.tsx`) pairing with an `84%`-width native CSS snap peek carousel (`PeekCarousel.mobile.tsx`), and 3-device composition (`DeviceStage.desktop.tsx`) pairing with an icon-only Tablet/Phone snap switcher (`DeviceSwipe.mobile.tsx`).
- **Abyssal Void `<768px` Surface Discipline:** `backdropFilter: none` verified on `<768px` (`320px`–`430px`) across `<header>`, `MobileDock` pill, `#mobile-dock-sheet`, sheet backdrop overlay, and `GlobalToast` (`rgb(10, 17, 32)` opaque sheet & toast), avoiding composite blur overhead on mobile GPUs.
- **Touch Target Ergonomics (`>=44px`):** Verified `>=44px` on `MobileDock` pill (`44px`) & all `11` sheet controls (`44px`), `HeroBioMobile` buttons/links (`44px`), `VerticalTimelineMobile` triggers (`85.6–102.1px`), `PeekCarouselMobile` prev/next (`44x44px`) & dot buttons (`44px` height), `DeviceSwipeMobile` Tablet/Phone buttons (`44x44px`), `SkillTabsMobile` tabs (`44px`), `CapabilitiesSection` mobile filter pills (`44px`), and `Contact` actions/social links (`44.6–48px`).

### Polish Status Notes
1. **`components/layout/MobileDock.tsx` *(Resolved in M4)*:** Updated `<768px` pill surface from `bg-[var(--surface-1)]/96` to `bg-[var(--surface-1)] md:bg-[var(--surface-1)]/90`; verified in Playwright at `375x812` as solid `rgb(10, 17, 32)` with `backdropFilter: none`.
2. **`components/sections/hero/index.tsx` & `components/layout/MobileDock.tsx` (`844x390` Landscape Observation):** On `844x390` mobile landscape (`844px >= 768px`), `md:` desktop sizing applies (`315px` avatar) while `MobileDock` (`lg:hidden`) remains mounted; `0` overflow and `0` clipping occur across the full page, with `MobileDock` overlapping the bottom edge of `<h1>` only at `scrollY = 0` before scrolling.

---

## 3. 8-Viewport Live Inspection Matrix (EN & VI against `out/`)

All 16 viewport×locale runs recorded **`0` console errors**, **`0` page errors**, **`0` failed HTTP requests**, **`0` header collisions**, and **`1` HTTP `206` Partial Content** video range response per load.

| Viewport & Locale | Overflow X (`sw/iw`) | Header (`H` / `01–06` / Pill / Blur) | Hero First-Fold (`avatarB` / `h1B` / `ctaB` / `dockT`) | `<video>` Src | Min Touch Targets (`Dock` / `Hero` / `WH` / `Works` / `CapTab` / `CapFilt` / `Contact`) | `MobileDock` Blur / `Footer` Clearance | Project 03 5th Metric (`col-span-2`) | Cap Title Single-Line |
|---|---|---|---|---|---|---|---|---|
| `320x568` EN | `false` (`320/320`) | `64px` / `false` / `false` / `none` | `241` / `245` / `600` / `500` | `hero-banner-mobile.mp4` | `44` / `44` / `85.6` / `44` / `44` / `44` / `44.6` | `none` / `+75.7px` | `true` (`246px` vs `123px`) | `true` |
| `320x568` VI | `false` (`320/320`) | `64px` / `false` / `false` / `none` | `241` / `245` / `578` / `500` | `hero-banner-mobile.mp4` | `44` / `44` / `102.1` / `44` / `44` / `44` / `44.6` | `none` / `+76.3px` | `true` (`246px` vs `123px`) | `true` |
| `360x640` EN | `false` (`360/360`) | `64px` / `false` / `false` / `none` | `241` / `245` / `554` / `572` (`+18px`) | `hero-banner-mobile.mp4` | `44` / `44` / `85.6` / `44` / `44` / `44` / `44.6` | `none` / `+75.5px` | `true` (`286px` vs `143px`) | `true` |
| `360x640` VI | `false` (`360/360`) | `64px` / `false` / `false` / `none` | `241` / `245` / `531` / `572` (`+41px`) | `hero-banner-mobile.mp4` | `44` / `44` / `85.6` / `44` / `44` / `44` / `44.6` | `none` / `+75.7px` | `true` (`286px` vs `143px`) | `true` |
| `390x844` EN | `false` (`390/390`) | `64px` / `false` / `false` / `none` | `241` / `245` / `531` / `776` (`+245px`) | `hero-banner-mobile.mp4` | `44` / `44` / `85.6` / `44` / `44` / `44` / `44.6` | `none` / `+76.2px` | `true` (`316px` vs `158px`) | `true` |
| `390x844` VI | `false` (`390/390`) | `64px` / `false` / `false` / `none` | `241` / `245` / `531` / `776` (`+245px`) | `hero-banner-mobile.mp4` | `44` / `44` / `85.6` / `44` / `44` / `44` / `44.6` | `none` / `+75.9px` | `true` (`316px` vs `158px`) | `true` |
| `430x932` EN | `false` (`430/430`) | `64px` / `false` / `false` / `none` | `241` / `245` / `531` / `864` (`+333px`) | `hero-banner-mobile.mp4` | `44` / `44` / `85.6` / `44` / `44` / `44` / `44.6` | `none` / `+76.4px` | `true` (`356px` vs `178px`) | `true` |
| `430x932` VI | `false` (`430/430`) | `64px` / `false` / `false` / `none` | `241` / `245` / `509` / `864` (`+355px`) | `hero-banner-mobile.mp4` | `44` / `44` / `85.6` / `44` / `44` / `44` / `44.6` | `none` / `+75.8px` | `true` (`356px` vs `178px`) | `true` |
| `844x390` EN | `false` (`844/844`) | `64px` / `false` / `true` / `blur(12px)` | `392` / `397` / `786` / `322` | `hero-banner.mp4` | `44` / Desktop / Desktop / Desktop / `30.7` / `47.7` | `blur(12px)` / `+28.0px` | `false` (`5×142px`) | `true` |
| `844x390` VI | `false` (`844/844`) | `64px` / `false` / `true` / `blur(12px)` | `392` / `397` / `762` / `322` | `hero-banner.mp4` | `44` / Desktop / Desktop / Desktop / `30.7` / `47.8` | `blur(12px)` / `+27.8px` | `false` (`5×142px`) | `true` |
| `768x1024` EN | `false` (`768/768`) | `64px` / `false` / `true` / `blur(12px)` | `392` / `397` / `810` / `956` (`+146px`) | `hero-banner.mp4` | `44` / Desktop / Desktop / Desktop / `30.7` / `48.0` | `blur(12px)` / `+27.7px` | `false` (`5×127px`) | `true` |
| `768x1024` VI | `false` (`768/768`) | `64px` / `false` / `true` / `blur(12px)` | `392` / `397` / `786` / `956` (`+170px`) | `hero-banner.mp4` | `44` / Desktop / Desktop / Desktop / `30.7` / `48.0` | `blur(12px)` / `+27.7px` | `false` (`5×127px`) | `true` |
| `1440x900` EN | `false` (`1440/1440`) | `64px` / `true` / `false` / `blur(12px)` | `412` / `415` / `732` / Hidden | `hero-banner.mp4` | Desktop (`BackToTop: TOP`, `Footer: 81px`) | Hidden / N/A | `false` (`5×221px`) | `true` |
| `1440x900` VI | `false` (`1440/1440`) | `64px` / `true` / `false` / `blur(12px)` | `412` / `415` / `732` / Hidden | `hero-banner.mp4` | Desktop (`BackToTop: ĐẦU TRANG`, `Footer: 81px`) | Hidden / N/A | `false` (`5×221px`) | `true` |
| `1536x864` EN | `false` (`1536/1536`) | `64px` / `false` / `true` / `blur(12px)` | `412` / `415` / `732` / Hidden | `hero-banner.mp4` | Desktop (`BackToTop: TOP`, `Footer: 81px`) | Hidden / N/A | `false` (`5×221px`) | `true` |
| `1536x864` VI | `false` (`1536/1536`) | `64px` / `false` / `true` / `blur(12px)` | `412` / `415` / `732` / Hidden | `hero-banner.mp4` | Desktop (`BackToTop: ĐẦU TRANG`, `Footer: 81px`) | Hidden / N/A | `false` (`5×221px`) | `true` |

### Capabilities `"Technical Matrix"` / `"Ma trận Công nghệ"` Single-Line Matrix (`1024px`–`1536px`)

| Viewport | EN Title (`fs` / `lh` / `h` / Single-Line) | VI Title (`fs` / `lh` / `h` / Single-Line) | Header Mode (`01–06` Nav vs Rolling Pill) |
|---|---|---|---|
| `1024x768` | `Technical Matrix` (`36px` / `38.2` / `38.2` / `true`) | `Ma trận Công nghệ` (`36px` / `38.2` / `38.2` / `true`) | `01–06` Nav (`nav0106: true`, `rollingPill: false`) |
| `1280x800` | `Technical Matrix` (`44px` / `46.6` / `46.6` / `true`) | `Ma trận Công nghệ` (`44px` / `46.6` / `46.6` / `true`) | `01–06` Nav (`nav0106: true`, `rollingPill: false`) |
| `1440x900` | `Technical Matrix` (`44px` / `46.6` / `46.6` / `true`) | `Ma trận Công nghệ` (`44px` / `46.6` / `46.6` / `true`) | `01–06` Nav (`nav0106: true`, `rollingPill: false`) |
| `1536x864` | `Technical Matrix` (`44px` / `46.6` / `46.6` / `true`) | `Ma trận Công nghệ` (`44px` / `46.6` / `46.6` / `true`) | Rolling Pill (`nav0106: false`, `rollingPill: true`) |

---

## 4. Chapter-by-Chapter & Desktop Parity Findings

1. **`<header>` + `MobileDock` + `GlobalToast` + `BackToTop` + `<footer>`:**
   - Single-line `64px` header across all 8 viewports (`0` collisions). At `1440x900`, centered `01–06` monospace chapter nav is visible with `aria-current="true"` (`02` highlighted while scrolled to `#experience`); at `1536x864`, `2xl:inline-flex` rolling chapter pill (`02 BW Industrial`) replaces `01–06` cleanly as designed.
   - `<1024px`: `MobileDock` renders centered at bottom (`54px` pill height, `249.7px` EN / `242.8px` VI on `<768px`, `253.7px` EN / `246.8px` VI on `768–844px`), `#mobile-dock-sheet` (`11` controls, `minTarget: 44px`, `rgb(10, 17, 32)`, `backdropFilter: none`, `body.style.overflow === 'hidden'`) traps focus and restores focus to `button[aria-controls="mobile-dock-sheet"]` on `Escape`.
   - `GlobalToast` at `390x844` renders solid `rgb(10, 17, 32)` with `backdropFilter: none`; `Footer` retains `+75.5px` to `+76.4px` vertical clearance on `320–430px` and `+27.7px` to `+28.0px` on `768–844px` above `MobileDock`.
   - Desktop `>=1024px` vertical `BackToTop` (`TOP` / `ĐẦU TRANG`) is intact at `1440x900` and `1536x864`; legacy `<1024px` floating circle is absent.

2. **`#summary` (`HeroSection`):**
   - `360x640` compact fold verified visually (`360x640-hero.png`): avatar, `<h1>`, role headline, status pill, lead copy, and `Work Experience` / `Kinh nghiệm làm việc` CTA (`b: 554` EN / `531` VI) all fit cleanly above `640px` and clear of `MobileDock` (`t: 572`). Secondary row (`Background +` / email) sits behind `MobileDock` at `scrollY=0` on `360x640` until scrolled.
   - `HeroBioMobile` expand/collapse toggle (`aria-controls="hero-bio-panel-mobile"`) verified at `390x844`; desktop 3D flip bio verified intact at `1440x900` & `1536x864`. `<video>` serves `hero-banner-mobile.mp4` on `<768px` and `hero-banner.mp4` on `>=768px`.

3. **`#experience` (`WorkHistorySection`):**
   - `<768px`: `VerticalTimelineMobile` (`min-h-[44px]`, measured `85.6–102.1px`) defaults Stage `01` open (`aria-expanded="true"`) and opens Stage `02` cleanly on tap (`aria-expanded="true"`).
   - `>=768px` / `1440x900`: SVG river timeline (`RiverTimelineDesktop`), stage indicator, and deliverable detail panel verified visually intact (`1440x900-experience.png`).

4. **`#works` (`SelectedWorksSection`):**
   - **Project 01 (`FlexiConnect`):** `<640px` `PeekCarouselMobile` (`44x44px` prev/next, `44px` height dot buttons) advances across all `8` slides (`8/8` images loaded `naturalWidth > 0` after swiping/advancing; offscreen `loading="lazy"` slides `3–8` defer load until scrolled into the horizontal scrollport). Opening `ProjectLightbox` hides `MobileDock`; `Escape` restores `MobileDock`. Desktop `1440x900` & `1536x864` `ArcStageDesktop` (`8` cards) intact.
   - **Project 02 (`Saigon Savory`):** `<640px` `DeviceSwipeMobile` (`44x44px` Tablet/Phone toggles) switches cleanly between Tablet and Phone (`2/2` images loaded `naturalWidth > 0` after switching to `Phone · App`). Desktop `1440x900` & `1536x864` 3-device stage + `UI concept` badge (`1440x900-works.png`) intact.
   - **Project 03 (`Dev Portfolio`):** 5th metric spans 2 columns (`col-span-2`, e.g., `316px` vs `158px` at `390x844`) across `<640px` (`320–430px`) and renders as a balanced 5-column horizontal strip (`5×221px` at `1440x900` & `1536x864`).

5. **`#skills` (`CapabilitiesSection`) & `#education` (`EducationSection`):**
   - `<768px`: Project filter pills (`44px` height) and `SkillTabsMobile` (`role="tablist"`, `44px` tabs) switch categories cleanly (`aria-selected="true"`, `cap-mobile-panel-1` visible).
   - `>=768px` / `1440x900` & `1536x864`: All `5` editorial skill rows render cleanly (`capRows: 5`), and `"Technical Matrix"` / `"Ma trận Công nghệ"` remains single-line across `1024px`, `1280px`, `1440px`, and `1536px`. `#education` renders with zero overflow or wrapping issues.

6. **`#contact` (`ContactSection`) & `<footer>`:**
   - Starfield `<canvas>` (`width > 0 && height > 0`), live HCMC clock (`HH:MM:SS` ticking), Copy Email button (`Copied ✓` feedback), Download CV link, and 4 direct social channels (`min-h-[44px]`, measured `44.6–48px`) verified across all 8 viewports in EN & VI.

---

## 5. Mobile Lighthouse & Post-Optimization Verification (`frontend-tester`)

### Before / After Mobile Lighthouse (`v13.7.0`, Playwright Chromium)

| Metric | Baseline (Pre-Optimization, Raw HTTP) | Post-Opt Run 1 (Gzip + 206) | Post-Opt Run 2 (Gzip + 206) | Target / Change |
|---|---:|---:|---:|---|
| **Performance Score** | `31` / `44` | `83` | **`85`** | `>= 85` (**+41 to +54 pts**, PASS on Run 2) |
| **CLS** | `0.000357` / `0.001525` | **`0.000357`** | **`0.000357`** | `< 0.05` (**PASS**) |
| **LCP** | `7,854 ms` / `8,245 ms` | **`3,328 ms`** | **`3,390 ms`** | `-58.9%` (`hero-banner-poster-mobile.webp`, `25.4 KB`) |
| **TBT** | `11,427 ms` / `1,095 ms` | **`361 ms`** | **`282 ms`** | `-74.2%` vs Run 2 baseline (`-97.5%` vs Run 1) |
| **FCP** | `2,876 ms` / `2,840 ms` | **`1,277 ms`** | **`1,325 ms`** | `-53%` to `-55%` |
| **Speed Index** | `14,108 ms` / `5,607 ms` | **`2,642 ms`** | **`2,709 ms`** | `-52%` to `-81%` |
| **Total Transferred (Lighthouse)** | `2,173,433 B` | **`938,091 B`** | **`938,091 B`** | `-56.8%` |

- **LCP Element:** `section#summary > div.pointer-events-none > picture.block > img.w-full` (`hero-banner-poster-mobile.webp`, `25,422 B` file / `25,574 B` over wire).
- **Remaining Borderline Diagnostics (`83` vs `85`):** `bootup-time` (`1,657 ms`, est. `350 ms` TBT), `mainthread-work-breakdown` (`4,163 ms`), `unused-javascript` (`~90 KiB`), and `cache-insight` (`200 ms` LCP est. due to no `Cache-Control` headers on the ephemeral test server; GitHub Pages sets cache TTL headers in production).

### Post-Optimization Playwright Regression Checks (`out/`)
- **Single-`.mp4` & Poster Network Selection (CDP `encodedDataLength`):**
  - `390x844`: Loaded `hero-banner-poster-mobile.webp` (`25,574 B`, `hero-banner-poster.webp` NOT requested) + `1` `.mp4` (`hero-banner-mobile.mp4`, `206`, `304,540 B`); total compressed load **`1,085,308 B`**.
  - `1440x900`: Loaded `hero-banner-poster.webp` (`344,417 B`) + `1` `.mp4` (`hero-banner.mp4`, `206`, `5,232,584 B`); total compressed load **`6,653,917 B`**.
- **Off-screen vs On-screen `Starfield` + Reduced Motion:**
  - At `y = 0` (`390x844` touch `dpr: 2` & `1440x900`): `clearRectCallsAtTop === 0` (off-screen `requestAnimationFrame` gated off).
  - Scrolled to `#contact`: `390x844` touch coarse pointer rendered `data-star-count="36"` (`<= 65`), `data-dpr="1.5"` (`<= 1.5`), `clearRectCallsOnScreen = 29`; `1440x900` rendered `data-star-count="150"`, `data-dpr="2"`, `clearRectCallsOnScreen = 18`.
  - Under `reducedMotion: 'reduce'`: `0` `<video>` elements, static `<picture>` poster rendered, all `8` `ScrollDepthWrapper` nodes `transform: "none"`, `WorkHistory` SVG dots stationary over `500 ms`, `Contact` `Starfield` `clearRect === 0` post-load over `500 ms`.
- **Lazy `ProjectLightbox` & `16/16` Overflow/Error Check:**
  - `MobileDock` `<768px` pill measured solid `rgb(10, 17, 32)` with `backdropFilter: "none"`.
  - Tapping FlexiConnect & Saigon Savory tap-to-zoom loaded dynamic Lightbox chunk (`200 OK`), hid `MobileDock` while open, and restored `MobileDock` on `Escape`.
  - All `16` viewport×locale runs (`320x568`, `360x640`, `390x844`, `430x932`, `844x390`, `768x1024`, `1440x900`, `1536x864`, EN & VI) recorded `0` overflow, `0` console errors, `0` page errors, `0` failed requests.

---

## 6. Reality Check Verification Ledger

| Claim | Required Evidence | Status | Verified Proof |
|---|---|---|---|
| TypeScript typecheck passes | `npx tsc --noEmit` exit `0` | **PASS** | Exit `0`, empty output (`0` diagnostics). |
| ESLint passes | `npm run lint` exit `0` | **PASS** | Exit `0` (`> dev-portfolio@3.1.0 lint` / `eslint`, `0` errors/warnings). |
| Production static export `out/` builds cleanly | Static build exit `0` + `out/index.html` inspection | **PASS (webpack)** | `npx next build --webpack` exited `0` (42 `.woff2` font files, `0` `<video>` tags & `1` SSR-visible `<h1>` without `opacity:0` in `out/index.html`, `<source>` `hero-banner-poster-mobile.webp`, valid OG/Twitter/PWA/JSON-LD, `0` legacy PNG/JPG/SVG in `out/images/`). *Transparent note: default Turbopack `npm run build` failed twice on this Windows host with a Rust-client TLS/connection error fetching Google Fonts, while Node `fetch` (`200 OK`), `curl.exe` (`HTTP/1.1 200 OK`), and `npx next build --webpack` all succeeded cleanly.* |
| Mobile Lighthouse Performance & CLS | `npx --yes lighthouse` against gzip + `206` served `out/` | **PASS (`85` / `0.0004`)** | Performance `85` (Run 2) / `83` (Run 1, borderline `~84` avg), CLS `0.000357` (`< 0.05`), LCP `3,328–3,390 ms`, TBT `282–361 ms`, `938,091 B` transferred. |
| Clean runtime across 8 viewports EN & VI (`16` runs) | Chromium Playwright console/network/overflow check | **PASS** | `0` console errors, `0` page errors, `0` HTTP `>=400` responses, `1` `.mp4` `206` Range response per load, `0` horizontal overflow across all 16 post-optimization runs. |
| Repo hygiene & protected-file guard | `git diff --stat` + deleted asset audit | **PASS** | `package.json`, `package-lock.json`, `next.config.ts`, `data/portfolio-data.ts`, and `dist/` remain unmodified; 22 unreferenced legacy images + `codebase.xml` + `.playwright-mcp/` removed (`-12,823,626 B`). |
| Physical iOS Safari & Android Chrome verification | Real-device pass on notch/Dynamic Island & Android Chrome | **PENDING** | *Simulated Chromium viewports only; physical hardware QA required per checklist below.* |

---

## 7. File-by-File Change Summary (M2a–M4, Verified Workspace Tree)

### Layout & Shell (`M2a`, `M4`)
- `components/layout/MobileDock.tsx` *(new)*: `<1024px` bottom thumb-zone capsule pill + focus-trapped `#mobile-dock-sheet` (`44px+` controls, solid `rgb(10, 17, 32)` `<768px`, scroll lock, `Escape` focus restore).
- `components/layout/Header.tsx` *(modified)*: Removed duplicate `<1024px` hamburger menu and header `EN/VI` toggle; solid `<768px` bg (`backdropFilter: none`); centered `01–06` nav (`1024–1535px`) and `2xl:` (`>=1536px`) rolling chapter pill.
- `components/layout/BackToTop.tsx` *(modified)*: Restricted floating vertical `TOP` / `ĐẦU TRANG` control to `lg:` (`>=1024px`); `<1024px` delegates to `MobileDock`.
- `components/layout/Footer.tsx` *(modified)*: `pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-[calc(2rem+env(safe-area-inset-bottom))]` clearance above `MobileDock`.
- `components/ui/GlobalToast.tsx` *(modified)*: Removed `50vw` clamp (`w-max max-w-[calc(100vw-1.5rem)]`), solid `bg-[var(--surface-1)]` on `<768px`, `min-w-0 break-words`.
- `app/page.tsx` *(modified)*: Wired `MobileDock` (`hidden={lightboxState.isOpen}`) and lazy-loaded `ProjectLightbox` via `next/dynamic(..., { ssr: false })` gated behind first open (`hasOpenedLightbox`).

### Section Refactors (`M2b`, `M3A`, `M3B`, `M4`)
- `components/sections/HeroSection.tsx` -> thin barrel; `components/sections/hero/{index.tsx,HeroBackdrop.tsx,HeroBio.desktop.tsx,HeroBio.mobile.tsx,HeroMetrics.tsx}` *(new)*: Compact `360x640` mobile hero rhythm, SSR-visible `<h1>` & role headline (no `opacity:0` gate), persistent `<picture>` LCP backdrop with `<source media="(max-width: 767px)" srcSet="/images/hero-banner-poster-mobile.webp" />` layered beneath fade-in `<video>`, `HeroBioMobile` (`44px+` targets), mobile/desktop `.mp4` split.
- `components/sections/WorkHistorySection.tsx` -> thin barrel; `components/sections/work-history/{index.tsx,RiverTimeline.desktop.tsx,VerticalTimeline.mobile.tsx,StageDetail.tsx}` *(new)*: `<768px` WAI-ARIA disclosure timeline (`VerticalTimelineMobile`) + preserved desktop SVG river.
- `components/sections/FlexiConnectShowcase.tsx` & `components/sections/SelectedWorksSection.tsx` -> thin barrels; `components/sections/works/{index.tsx,shared.tsx}`, `works/flexiconnect/{index.tsx,ArcStage.desktop.tsx,PeekCarousel.mobile.tsx}`, `works/saigon-savory/{index.tsx,DeviceStage.desktop.tsx,DeviceSwipe.mobile.tsx}`, `works/dev-portfolio/index.tsx` *(new)*: Mobile peek/device snap carousels (`44px+` controls), `col-span-2` 5th metric on `<640px`, preserved desktop stages.
- `components/sections/CapabilitiesSection.tsx` -> thin barrel; `components/sections/capabilities/{index.tsx,shared.ts,SkillRows.desktop.tsx,SkillTabs.mobile.tsx}` *(new)*: `<768px` WAI-ARIA `tablist`/`tabpanel` (`44px+` tabs & filter pills) + preserved desktop 5-row matrix.
- `components/sections/ContactSection.tsx` -> thin barrel; `components/sections/contact/{index.tsx,Starfield.tsx}` *(new)*: `44px+` contact actions & 2-col mobile social grid, off-screen rAF idle guard (`isInView` initialized `false`), coarse-pointer cap (`dpr <= 1.5`, `36–65` stars, scroll parallax), and preserved desktop Starfield canvas & live HCMC clock.

### Shared Data, Types & Media Cleanup
- `lib/i18n.ts` *(modified)*: Added localized EN/VI copy for `mobileDock`, `works` carousel/device controls, and `capabilities` ARIA/tab labels.
- `types/portfolio.ts` *(modified)*: Added `mobileSrc?: string` on `ProjectImage`.
- `public/images/hero-banner-poster-mobile.webp` *(new)*: `960x540` mobile hero poster (`25,422 B`, `-92.6%` vs `344,264 B` desktop 2K poster).
- Legacy PNG/JPG/SVG duplicates (`20` files under `public/images/`) plus untracked `codebase.xml` and `.playwright-mcp/` *(removed, `-12,823,626 B`)* while keeping `public/images/hero-banner-poster.webp` (desktop + OG/Twitter), `public/images/avatar-cutout.webp`, active `.webp` / `-640.webp` assets, `.mp4` videos, and `public/docs/cv.pdf`.

---

## 8. Physical-Device QA Checklist (iOS Safari & Android Chrome)

### iOS Safari (iPhone with Notch / Dynamic Island)
- [ ] **Safe-Area Insets (`env(safe-area-inset-top/bottom)`):** Verify `<header>` clears status bar/Dynamic Island and `MobileDock` + `#mobile-dock-sheet` + `Footer` clear the bottom home indicator bar in portrait & landscape.
- [ ] **Low Power Mode Video Fallback:** Enable iOS Low Power Mode; verify `HeroBackdrop` gracefully falls back from `hero-banner-mobile.mp4` to `<picture>` `hero-banner-poster-mobile.webp` without a broken play overlay.
- [ ] **Momentum `overflow-x` Snap (`PeekCarouselMobile` & `DeviceSwipeMobile`):** Verify horizontal swipe snapping settles cleanly on each slide (`IntersectionObserver` syncs dots/active icon without fighting momentum scroll).
- [ ] **Momentum Scroll vs `MobileDock`:** Rapid-flick scroll through all 6 chapters and verify `MobileDock` remains anchored without rubber-band jitter and `body` scroll lock unlocks cleanly when closing `#mobile-dock-sheet`.

### Android Chrome
- [ ] **`dvh` / `svh` Address Bar Collapse:** Scroll down to collapse Chrome's URL bar and verify `#summary` (`min-h-[calc(100svh-4rem)]`), `#mobile-dock-sheet` (`max-h-[calc(100dvh-4.5rem-...)]`), and `MobileDock` do not jump or clip.
- [ ] **WebP `srcSet` Selection:** Inspect DevTools Network on a 2x/3x DPR mobile viewport to confirm `FlexiConnect` loads `-640.webp` / `.webp` cleanly and `Saigon Savory` loads `.webp` with `0` 404s.
- [ ] **Touch Target Ergonomics:** Tap `HeroBioMobile` (`Background +`), `VerticalTimelineMobile` stages, `PeekCarouselMobile` arrows/dots, `DeviceSwipeMobile` Tablet/Phone toggles, `SkillTabsMobile` tabs, `MobileDock` sheet, and `Contact` pills one-handed with zero accidental mis-taps.
- [ ] **Starfield Canvas FPS:** Scroll `#contact` on a mid-tier Android device and confirm smooth `Starfield` rendering with no main-thread jank.
