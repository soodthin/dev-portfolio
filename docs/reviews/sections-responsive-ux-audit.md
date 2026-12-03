# Cross-Device Sections Responsive UX & Accessibility Audit

### 🧱 UI Finish Gate: PASS

**Examined Scope:**
- Live static production export (`out/` served at `http://127.0.0.1:4173/dev-portfolio/` with `/dev-portfolio` `basePath` mapping) in both **EN** and **VI** across `375x812`, `768x1024`, and `1440x900` (including `prefers-reduced-motion: reduce` and `navigator.connection.saveData = true` checks).
- Source files audited:
  - `components/sections/HeroSection.tsx`
  - `components/sections/WorkHistorySection.tsx`
  - `components/sections/FlexiConnectShowcase.tsx`
  - `components/sections/SelectedWorksSection.tsx`

---

## Live Browser Measurements (Static Export `out/`)

| Viewport | Lang / Mode | `scrollWidth` / `innerWidth` | Horizontal Overflow | R1 Hero Media & Bio | R2 WorkHistory | R3 FlexiConnect | R4 SelectedWorks |
|---|---|---|---|---|---|---|---|
| `375x812` | EN | `370 / 375` | None (`false`) | `video: 0`, `0` `.mp4` reqs, poster `2560px` loaded; bio `AnimatePresence` (`44px` btns) | SVG hidden (`none`), 5-stage stepper (`57px` height), `01/05`→`05/05` (`scaleX(0.2..1)`), unclipped (`401–446px`) | `16:10` (`1.6`) mobile card, Prev/Next `44x44px`, `01/08`↔`02/08` click & keys, tap opens Lightbox | `0` `.animate-pulse`, pills `44px`, Tablet/Phone re-tap stays selected, Lightbox indices `01/06`, `02/06`, `03/06` |
| `375x812` | VI | `370 / 375` | None (`false`) | `Tiểu sử +`/`−` renders 2-para VI bio without clipping (`overflowX: false`) | All 5 VI stages unclipped (`scrollH === clientH`, `423–446px`) | Sub-threshold `20px` drag resets `translate3d(0px, 0px, 0px)` (`opacity: 1`), suppresses Lightbox; `-90px` swipe advances to `02 / 08` | All 4 `HighlightExplorer` VI tabs unclipped (`178px` panel, `44px` tabs), `Điện thoại · App` & trigger `44px` |
| `768x1024` | VI & EN | `763 / 768` | None (`false`) | `<video>` mounted (`hero-banner.mp4`), poster overlays intact | SVG river `flex`, mobile stepper `none`; `ArrowRight`/`End`/`Home` moves `role="tab"` focus; Stage 05 panel `360px` unclipped | 3D Orbital Coverflow `block`; `44x44px` Prev/Next beneath stage (`prevTop: 727 > stageBottom: 715`, no overlap) | 3-device stage preserved; Laptop `Enter` & `Space` open Lightbox at `03 / 06` |
| `1440x900` | EN & VI | `1435 / 1440` | None (`false`) | `<video>` mounted; 3D `rotateX(180deg)` flip (`matrix3d(1,0,0,0,0,-1,0,0,0,0,-1,0,0,0,0,1)`), 2-col bio crisp | SVG river active; all 5 VI stages fit `232px` (`scrollH === clientH === 232`) with zero clipping | 3-col `max-w-[1600px]` (`hasWScreen: false`); `25px` drag restores resting card `transform`; `ArrowRight`/`ArrowLeft` & `Enter` work | 3-device parallax stage preserved; all 4 `HighlightExplorer` VI tabs fit `166px` inner height (`clipped: false`) |
| `1440x900` | `reducedMotion: 'reduce'` | — | None | `video: 0`, `0` `.mp4` reqs, poster `2560px` loaded | SVG RAF loop & dashed spin (`motion-reduce:animate-none`) disabled | Transitions disabled; controls functional | Scroll parallax disabled cleanly |
| `1440x900` | `saveData: true` | — | None | `video: 0`, `0` `.mp4` reqs, poster `2560px` loaded | SVG river active | 3D coverflow active | 3-device stage active |

*(Note: `scrollWidth` is 5px below `innerWidth` on Windows Chromium due to the custom `5px` scrollbar in `app/globals.css:70-71`; zero horizontal overflow occurs at any breakpoint. All runtime console/HTTP asset checks returned 0 errors on `/dev-portfolio/`.)*

---

## Detailed Checklist Verification

1. **R1 — `HeroSection.tsx` Responsive Media Gating & Bio Transition (`PASS`):**
   - `HeroSection.tsx:15-67,111`: `useShouldPlayHeroVideo()` uses `useSyncExternalStore` with `getServerSnapshot = () => false` and evaluates `(min-width: 768px)`, `!(prefers-reduced-motion: reduce)`, and `!Boolean(navigator.connection?.saveData)` synchronously on client mount. Verified live: `0` `<video>` elements and `0` requests to `hero-banner.mp4` at `375x812`, at `1440x900` with `reducedMotion: 'reduce'`, and at `1440x900` with `navigator.connection.saveData = true`; static `/images/hero-banner-poster.webp` (`naturalWidth: 2560`) renders with `priority` and both radial/linear dissolve overlays (`HeroSection.tsx:207-231`).
   - `HeroSection.tsx:274-500`: `<768px` uses `<AnimatePresence mode="wait" initial={false}>` (`opacity`, `y`) so tall Vietnamese `aboutParagraphs` expand naturally without clipping or jumping; `>=768px` preserves the 3D `rotateX(180deg)` flip (`matrix3d(..., -1, ..., -1, ...)` verified at `1440x900`). Bio, email copy, and Work Experience buttons all measure `44px` height at `375x812`.

2. **R2 — `WorkHistorySection.tsx` Mobile Stepper, SVG River & Panel Height (`PASS`):**
   - `WorkHistorySection.tsx:71-142`: SVG measurement (`getTotalLength()`, `getPointAtLength()`) and `IntersectionObserver` + `requestAnimationFrame` particle loop are gated on `isMdUp` (`>=768px`) and `!prefersReducedMotion`.
   - `WorkHistorySection.tsx:273-368`: SVG river (`hidden md:flex`) exposes `role="tablist"` / `role="tab"`, roving `tabIndex`, `ArrowLeft`/`ArrowRight`/`Home`/`End`/`Enter`/`Space` keyboard navigation (`155-190`), `group-focus-visible:opacity-100` SVG focus ring (`326-332`, verified `opacity: 1` on `:focus-visible`), and `motion-reduce:animate-none` (`323`).
   - `WorkHistorySection.tsx:370-431`: On `<768px`, the `md:hidden` horizontal 5-stage stepper (`01–05`, `57px` tall buttons, `snap-x snap-mandatory`) pairs with a compositor-driven `scaleX` progress rail (`0.2` → `1.0`) and `01 / 05` counter.
   - `WorkHistorySection.tsx:433`: `min-h-[270px] sm:min-h-[240px] lg:min-h-[232px]` renders all 5 stages in both EN and VI with zero clipping (`scrollHeight === clientHeight`).
   - *(Non-blocking pre-existing observation outside R1–R4 scope: at `768x1024`, the final `"s"` of `"Giao diện Frontend & DevOps"` on SVG Stage 05 touches the right edge of the `viewBox="0 0 1040 270"` container.)*

3. **R3 — `FlexiConnectShowcase.tsx` Safe Full-Bleed, Controls & Mobile Carousel (`PASS`):**
   - `FlexiConnectShowcase.tsx:199,263`: Removed `w-screen` and `left-1/2 -translate-x-1/2`; replaced with `w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16`. Zero horizontal overflow across all tested viewports (`375px`, `768px`, `1440px`).
   - `FlexiConnectShowcase.tsx:100-194`: Drag updates mutate `cardRefs`, `dotRef`, and `mobileCardRef` inside a single `requestAnimationFrame` with zero per-pixel React `setState`; `finishDrag` and `handlePointerCancel` restore exact resting `transform`/`opacity`/`zIndex` (`restingTransformMatch: true`), suppress clicks for `Math.abs(dx) >= 8`, and step only when `Math.abs(dx) >= 42`.
   - `FlexiConnectShowcase.tsx:281-300,303-375,378-494`: Scoped `role="region"` keyboard handling supports `ArrowLeft`/`ArrowRight` and `Enter`/`Space` (ignoring child `<button>` focus so `Enter` on Next advances the slide instead of opening Lightbox). `<640px` renders the `16:10` swipeable carousel + pagination indicator + `44x44px` Prev/Next buttons; `>=640px` preserves the 3D Orbital Horizon Coverflow with non-overlapping `44x44px` Prev/Next buttons cleanly below the stage.

4. **R4 — `SelectedWorksSection.tsx` Highlights & Project 02 Stage (`PASS`):**
   - `SelectedWorksSection.tsx:153,176`: `HighlightExplorer` uses `min-h-[180px] sm:min-h-[168px]` without clipping (`scrollH === clientH` across all 4 VI tabs at `375px` and `1440px`) and `min-h-[44px] lg:min-h-0` tabs for `<1024px` touch ergonomics.
   - `SelectedWorksSection.tsx:220`: `.animate-pulse` removed (`0` `.animate-pulse` nodes in `#works`).
   - `SelectedWorksSection.tsx:333-343,456-581,600-605`: `<640px` Device Selector Pill Bar (`44px` height) switches single full-width readable Laptop, Tablet, and Phone previews directly (re-tapping active Tablet or Phone keeps that device selected), paired with an explicit `44px`-tall Lightbox trigger opening indices `2` (`03 / 06`), `0` (`01 / 06`), and `1` (`02 / 06`). On `>=640px`, the 3-device layered stage is preserved and Laptop `role="button"` activates on both `Enter` and `Space`.

5. **R5 — Preservation, Production Readiness & Export Hygiene (`PASS`):**
   - `package.json` is unchanged (no new dependencies), all animations use GPU-composited `transform`/`opacity`, `public/` and `out/` contain no review documents, and `dist/` has no created archives.

---

#### 💎 Approved Distinct Elements

- **Zero-Preload Responsive Hero Media (`HeroSection.tsx:40-67,189-231`):** Synchronous `useSyncExternalStore` gating guarantees `0` `<video>` mounts and `0` `.mp4` network requests on mobile, `prefers-reduced-motion`, and `Save-Data`, while preserving the cosmic horizon poster + dual dissolve overlays.
- **Tactile Mobile Pipeline Stepper & Keyboard-Navigable River (`WorkHistorySection.tsx:295-431`):** `<768px` horizontal snap stepper with `scaleX` progress rail complements the `>=768px` Bezier river and roving `tabIndex` SVG focus rings without diluting desktop craft.
- **60fps Imperative Orbital Coverflow & `16:10` Mobile Stage (`FlexiConnectShowcase.tsx:100-194,303-494`):** Ref+RAF drag updates eliminate per-pixel React re-renders, cleanly separate mobile `16:10` framing from desktop 3D perspective, and position `44x44px` controls cleanly outside the orbital cards.
- **Readable Single-Device Mobile Stage (`SelectedWorksSection.tsx:456-581`):** Replaces cramped overlapping mobile mockups with crisp single-device Laptop/Tablet/Phone previews and an unmistakable `44px` Lightbox trigger while keeping the 3-device scroll composition intact from `640px` upward.
