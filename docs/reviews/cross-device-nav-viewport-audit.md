# Cross-Device Navigation & Mobile Viewport Audit

### 🧱 UI Finish Gate: PASS (Post-Fix Re-Verification)

**Examined Scope:**
- Live static production export (`out/` served at `http://127.0.0.1:4173/dev-portfolio/` with `/dev-portfolio` `basePath` mapping) in both **EN** and **VI** across `360x800`, `375x812`, `768x1024`, `1024x768`, `1440x900`, `1535x900`, `1536x900`, and `3840x2160` (4K).
- Source files inspected:
  - `app/layout.tsx`
  - `app/page.tsx`
  - `app/globals.css`
  - `components/layout/Header.tsx`
  - `components/layout/BackToTop.tsx`
  - `components/layout/Footer.tsx`
  - `components/layout/SectionTracker.tsx`
  - `components/motion/ScrollProgress.tsx`
  - `components/ui/GlobalToast.tsx`
  - `components/providers/PortfolioProvider.tsx`
  - `components/sections/HeroSection.tsx`
  - `components/sections/CapabilitiesSection.tsx`
  - `components/sections/EducationSection.tsx`
  - `components/sections/ContactSection.tsx`

---

## Live Browser Measurements (Static Export `out/`)

| Viewport | Lang | `scrollWidth` / `innerWidth` | Horizontal Overflow | Rolling Pill (`lg:hidden 2xl:inline-flex`) | Centered `01–06` Nav (`lg:flex 2xl:hidden`) | `SectionTracker` (`2xl:flex`) | `<1024px` Menu Trigger / Sheet Targets | `BackToTop` Mode & Box |
|---|---|---|---|---|---|---|---|---|
| `360x800` (boundary) | VI | `355 / 360` | None (`false`) | Hidden (`display: none`) | Hidden (`display: none`) | Hidden | Trigger `44x44px`; single-line header (`Thái Đỗ Thịnh` + `EN·VI` + `Liên hệ` + menu, `~41px` gap) | Circular `44x44px` (`x: 295.2, y: 736`) |
| `375x812` (primary) | EN | `370 / 375` | None (`false`, open & closed) | Hidden (`display: none`) | Hidden (`display: none`) | Hidden | Trigger `44x44px`; sheet close `44x44px`; 6 chapters `338.4x44px`; Share & EN/VI `338.4x44px` | Circular `44x44px` (`x: 310.4, y: 748`) |
| `768x1024` (primary) | VI | `763 / 768` | None (`false`) | Visible (`flex`, `02 BW Industrial`) | Hidden (`display: none`) | Hidden | Trigger `44x44px`; Share icon visible in header (`32.6x32.6px`, `44px` inside sheet) | Circular `44x44px` (`x: 703.2, y: 960`) |
| `1024x768` (`lg` boundary) | VI | `1019 / 1024` | None (`false`) | Hidden (`display: none`) | Visible (`flex`, single-line `y: 16.7`, `h: 29.9px`) | Hidden (`display: none`) | Hidden (`display: none`) | Desktop vertical `ĐẦU TRANG` (`32.3x171.2px`) |
| `1440x900` (primary) | EN | `1435 / 1440` | None (`false`) | Hidden (`display: none`) | Visible (`flex`, single-line `y: 16.7`, `h: 29.9px`) | Hidden (`display: none`) | Hidden (`display: none`) | Desktop vertical `TOP` |
| `1535x900` (`xl` upper boundary) | EN | `1530 / 1535` | None (`false`) | Hidden (`display: none`) | Visible (`flex`) | Hidden (`display: none`) | Hidden (`display: none`) | Desktop vertical `TOP` |
| `1536x900` (`2xl` boundary) | EN | `1531 / 1536` | None (`false`) | Visible (`flex`, `02 BW Industrial`) | Hidden (`display: none`) | Visible (`flex`) | Hidden (`display: none`) | Desktop vertical `TOP` |
| `3840x2160` (4K) | EN | `3835 / 3840` | None (`false`) | Visible (`flex`) | Hidden (`display: none`) | Visible (`flex`) | Hidden (`display: none`) | Desktop vertical `TOP` |

*(Note: `scrollWidth` is 5px below `innerWidth` on desktop Windows Chromium due to the custom `5px` scrollbar in `app/globals.css:70-71`; zero horizontal overflow occurs at any breakpoint.)*

---

## Detailed Checklist Verification

1. **Zero Horizontal Overflow (`360px` to `4K`, EN & VI):** PASS (`document.documentElement.scrollWidth <= window.innerWidth` across all 8 tested viewports, including `360x800` VI and `375x812` with `#mobile-chapter-sheet` open).
2. **Touch Targets (`<1024px`):** PASS for all new mobile navigation controls (`Header.tsx:334` trigger `44x44px`, `Header.tsx:383` sheet close `44x44px`, `Header.tsx:403` 6 chapter rows `min-h-[44px]`, `Header.tsx:438,457` sheet Share & EN/VI toggle `min-h-[44px]`, `BackToTop.tsx:88` circular button `44x44px`). *(Observation: pre-existing header bar `EN · VI`, `sm:inline-flex` Share icon at `768px`, and `Contact` pills remain `28–32.6px` tall per `SPEC.md:66`, while full `44px`-tall Share and EN/VI controls are provided inside the mobile sheet.)*
3. **1024px–1535px (`lg`–`xl`) Header Navigation:** PASS. Left rolling pill is hidden (`lg:hidden 2xl:inline-flex`), centered `01–06` monospace nav is single-line (`29.9px` height) with zero wrapping or collisions in both EN and VI, `aria-label` (`04 · Ma trận Công nghệ`) and `aria-current="true"` are present, and both hover and `:focus-visible` (`Tab`) reveal the localized tooltip cleanly beneath the header (`opacity: 1`, `top: 50.5px`) with zero clipping.
4. **`>=1536px` (`2xl`) Preservation:** PASS. `SectionTracker` (`2xl:flex`) and rolling chapter pill (`2xl:inline-flex`) restore cleanly at `1536px`; centered `01–06` nav hides; desktop vertical `BackToTop` indicator is preserved from `1024px` upward.
5. **`<1024px` Mobile Sheet & `BackToTop`:** PASS. Mobile sheet (`#mobile-chapter-sheet`, `z-[45]`) and backdrop (`z-[42]`) render as `<React.Fragment>` siblings outside `<header>` (`z-[46]`), unclipped (`504.4px` height at `375x812`), close cleanly on `Escape` and chapter selection (restoring `body.style.overflow = ''` and scrolling to target), Share fallback triggers `GlobalToast` even when `navigator.clipboard.writeText` rejects (`Header.tsx:135-159`), `GlobalToast` never collides with `BackToTop`, and after the `Footer.tsx:10` remediation, `BackToTop` clears `Footer` colophon text cleanly (`y` gap `19.6–20.4px`) at both `375x812` and `768x1024`.
6. **Viewport, Safe-Area (`R3`), Styling (`R4`), & Assets:** PASS.
   - `app/layout.tsx:47-51,64`: `viewportFit: 'cover'` renders `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>`; `body` uses `min-h-[100dvh]` (`812px` at `375x812`, `2160px` at `3840x2160`).
   - `app/page.tsx:55`: `min-h-[100dvh]`.
   - `app/globals.css:23-26,51-57`: `html, body` enforce `overflow-x: clip`, preserving sticky positioning while blocking horizontal scrollbars; all CSS variables match existing tokens.
   - `components/motion/ScrollProgress.tsx:10`: `top-[calc(4rem+env(safe-area-inset-top))]` resolves to `64px` flush beneath `<header>`.
   - `components/sections/HeroSection.tsx:126`, `CapabilitiesSection.tsx:93`, `EducationSection.tsx:15`, `ContactSection.tsx:425`, `components/ui/GlobalToast.tsx:20`: all use `svh`/`dvh` and `env(safe-area-inset-*)` with zero remaining `min-h-screen` or raw `vh`.
   - Links & Assets: `10/10` `<a>` links resolve cleanly (`0` dead links), `0` broken images, and `0` failed `/dev-portfolio/` asset requests. (Only a default browser request to root `/favicon.ico` returned 404 outside `/dev-portfolio/`.)

---

#### ✅ Post-Fix Re-Verification Results (Rebuilt `out/`)

All previously identified issues have been resolved and verified against the rebuilt static production export (`out/`):

1. **`components/layout/Footer.tsx:10` — Mobile/tablet `BackToTop` clearance (`PASS`):**
   - `Footer.tsx:10` updated to `pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-[calc(2rem+env(safe-area-inset-bottom))]`.
   - `375x812` (scrolled to bottom): `footerPaddingBottom: 84px`, `colophonBottom: 727.7px` (EN) / `727.6px` (VI), `BackToTop` `top: 748px` → **`y` gap `+20.3px` (EN) / `+20.4px` (VI)**, zero intersection, `overflowX: false`.
   - `768x1024` (scrolled to bottom): `footerPaddingBottom: 84px`, `colophonBottom: 940.0px` (EN) / `940.4px` (VI), `BackToTop` `top: 960px` → **`y` gap `+20.0px` (EN) / `+19.6px` (VI)**, zero intersection, `overflowX: false`.
   - `1440x900` (`lg`–`xl`): `footerPaddingBottom: 32px` preserved, centered `01–06` nav `flex`, rolling pill `none`, desktop vertical `BackToTop` `block`, `overflowX: false`.
2. **`components/layout/Header.tsx:135-159` — Clipboard rejection fallback (`PASS`):**
   - Verified in headless browser without mocking `navigator.clipboard`: clicking `"Copy portfolio link"` inside `#mobile-chapter-sheet` falls back to `document.execCommand('copy')` when `navigator.clipboard.writeText` rejects and displays `GlobalToast` (`"Copied portfolio link to clipboard"`).

*(Non-blocking pre-existing observation outside R1–R4 scope: at `768x1024`, the final label `"Giao diện Frontend & DevOps"` in `WorkHistorySection`'s SVG trajectory diagram touches the right edge of the SVG box.)*

---

#### 💎 Approved Distinct Elements

- **Single-Line `360px` Vietnamese Header (`Header.tsx:175-343`):** `Thái Đỗ Thịnh`, `EN · VI`, `Liên hệ`, and the `44x44px` menu trigger fit on one line at `360px` with `~41px` breathing space and zero wrapping.
- **Collision-Free `1024px–1535px` Monospace Chapter Bar (`Header.tsx:235-269`):** `01–06` tabular-nums pills align cleanly on a single line (`29.9px` height) matching `SectionTracker` tokens (`--accent-deep`, `--surface-1`, `--hairline`), with hover and `:focus-visible` localized tooltips (`04 · Ma trận Công nghệ`) rendering cleanly beneath the header without clipping.
- **Sibling Fragment Mobile Sheet (`Header.tsx:347-475`):** Rendered outside `<header>`'s `backdrop-blur-md` containing block (`z-[45]` sheet over `z-[42]` backdrop below `z-[46]` header), with `>=44px` touch targets, crisp active chapter indicator dot, Share + EN/VI actions, and Lenis-safe scroll unlock order.
- **Safe-Area & `dvh`/`svh` Token Discipline:** Consistent use of `--bg`, `--surface-1`, `--surface-2`, `--hairline`, `--hairline-strong`, `--accent`, and `env(safe-area-inset-*)` across `layout.tsx`, `ScrollProgress.tsx`, `GlobalToast.tsx`, `HeroSection.tsx`, and `ContactSection.tsx`.

---

#### 🛠️ Applied Fix Verified

`Footer.tsx:10` (`pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-[calc(2rem+env(safe-area-inset-bottom))]`) and `Header.tsx:135-159` (`navigator.clipboard.writeText` rejection fallback to `document.execCommand('copy')`) are verified live in the rebuilt static export (`out/`). Gate decision: **PASS**.
