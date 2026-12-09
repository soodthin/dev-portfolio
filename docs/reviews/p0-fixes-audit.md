# P0 Content, Font, CV, Layout & Print Fixes — Verification Audit

**Verdict:** **PASS** (UI Finish Gate: **PASS** · Reality Check: **PASSED**)  
**Target:** Static production export (`out/` served under `/dev-portfolio/`)  
**Viewports Audited:** Desktop (`1024x768`, `1280x800`, `1440x900`) and Mobile (`375x812`) in both EN and VI  
**Scope:** Resolution and live verification of all 12 pre-existing P0 defects prior to the Adaptive Mobile Shell refactor.

---

## 1. Pre-flight, Build & Repository Hygiene (R1, R2)

| Check | Result | Measured Evidence |
| --- | --- | --- |
| Pre-flight CV PDF (R1) | **PASS** | `public/docs/cv.pdf` and `out/docs/cv.pdf` present (`175,767` bytes; SHA-256 `3929ce97c37104f503be158c8330f09d0a5378504957df5d8d34cc7557eaac12`) |
| `npm run lint` | **PASS** (exit `0`) | `0` errors; `1` pre-existing warning in untouched `components/sections/WorkHistorySection.tsx:54:20` |
| `npx tsc --noEmit` | **PASS** (exit `0`) | Strict TypeScript clean across workspace |
| `npm run build` | **PASS** (exit `0`) | `Next.js 16.3.7 (Turbopack)` static export (`out/`, `/dev-portfolio` `basePath`) |
| `package.json` diff | **PASS** | Only line 3 `"version"` changed from `"3.0.0"` → `"3.1.0"`; zero dependency changes |
| `package-lock.json` diff | **PASS** | Only lines 3 & 9 `"version"` changed to `"3.1.0"`; lines 6079 & 6328 untouched |
| `next.config.ts` & `dist/` | **PASS** | `git diff next.config.ts` empty; `dist/` untouched (no new archives) |
| Suppressions & test scripts | **PASS** | Zero `@ts-ignore`/`eslint-disable` suppressions, zero installed test packages, zero committed test scripts |
| Preserved Invariants (R2) | **PASS** | `"Projects"` / `"Featured Projects"`, `COMMON_SKILL_CONTEXTS` (`MySQL` on Saigon Savory App), and centered circular icon-only Project 02 device selector buttons intact |

---

## 2. Twelve P0 Defects Matrix (Symptom → Fix → Verification Evidence)

| ID | Files | Symptom | Fix Implemented | Live Runtime / DOM / CSS Proof (`out/` under `/dev-portfolio/`) |
| --- | --- | --- | --- | --- |
| **P0-01** | `package.json`, `package-lock.json` | Package version `"3.0.0"` mismatched Footer `v3.1` | Bumped `"version"` to `"3.1.0"` (`package.json:3` + `package-lock.json:3,9` only) | `git diff --unified=0` confirms only those lines changed; lines 6079 & 6328 untouched |
| **P0-02** | `data/portfolio-data.ts` | Education period used `"Expected"` / `"Dự kiến"` | Updated `education.period` to `"Oct 2022 — Dec 2026 · Degree awarded Jan 2027"` (EN) and `"Tháng 10/2022 — Tháng 12/2026 · Nhận bằng tháng 01/2027"` (VI) | Rendered DOM under `#education` matches exact EN & VI strings |
| **P0-03** | `components/sections/EducationSection.tsx` | Duplicate `{edu.major}` line rendered beneath `{edu.degree}` | Removed duplicate `<p>{edu.major}</p>` element while preserving `Education.major` in data/types | `#education` `<p>` nodes contain only degree (`Bachelor of Science in Computer Science` / `Cử nhân Khoa học Máy tính`) + 2 language proficiency notes |
| **P0-04** | `HeroSection.tsx`, `data/portfolio-data.ts`, `lib/i18n.ts` | `"Final-year"` / `"sinh viên năm cuối"` copy across Hero & Education | Replaced with `"graduating Dec 2026"` / `"tốt nghiệp 12/2026"` in `roleDescription`, `aboutParagraphs[0]`, `education.status`, and localized Hero bio lead | Zero occurrences of `"Final-year"`, `"final-year"`, `"sinh viên năm cuối"`, or `"Kỹ sư Khoa học Máy tính năm cuối"` in EN/VI DOM or source |
| **P0-05** | `lib/i18n.ts`, `HeroSection.tsx`, `data/portfolio-data.ts` | `vi.hero.viewWork` mismatched EN, Hero ternary hardcoded, metric read `"Production REST APIs"` | Aligned `vi.hero.viewWork` (`"Kinh nghiệm làm việc"`), wired `HeroSection` to `{t.hero.viewWork}`, renamed metric to `"REST APIs Built"` / `"REST API đã xây dựng"` | Verified in live EN/VI DOM; zero `"Production REST APIs"` / `"REST API Production"` hits |
| **P0-06** | `components/sections/HeroSection.tsx` | `data.profile.statusText` defined in data but never rendered | Rendered `data.profile.statusText` pill below role headline with a single solid dot (`w-1.5 h-1.5 rounded-full`) and no pulse/ping animation | Visible in EN (`"Available for Software Engineering Roles · Ho Chi Minh City"`) & VI (`"Sẵn sàng cho vị trí Kỹ sư Phần mềm · TP. Hồ Chí Minh"`); `animPulsePing: 0` |
| **P0-07** | `data/portfolio-data.ts`, `lib/i18n.ts`, `HeroSection.tsx`, `ContactSection.tsx` | Empty `resumeUrl: ''`, `window.print()` fallback, `<Printer>` icon, missing Hero CV CTA | Set `resumeUrl: '/docs/cv.pdf'` (EN/VI); removed `window.print()`; wired `getAssetPath(data.profile.resumeUrl)` (`target="_blank" rel="noopener noreferrer"`); `<FileDown>` + localized tooltip in Contact; added Download CV in Hero with `tabIndex={bioOpen ? -1 : 0}` on desktop front face | `fetch('/dev-portfolio/docs/cv.pdf')` → `200 OK` (`application/pdf`, `175,767` bytes); Hero & Contact CTAs link to `/dev-portfolio/docs/cv.pdf`; Hero desktop `tabIndex` toggles `0` → `-1` when `bioOpen === true` |
| **P0-08** | `components/ui/SectionHeading.tsx` | `"Technical Matrix"` / `"Ma trận Công nghệ"` wrapped onto 2 lines at desktop widths beside `"Finance Data Processing Web"` pill | Adjusted `rightElement` grid split to `lg:col-span-5 xl:col-span-5` / `lg:col-span-7 xl:col-span-7` and heading scale to `lg:text-[2.5rem] xl:text-[3.125rem]` | `getClientRects().length === 1` (`1` line) at `1024px` (`36px`), `1280px` (`44px`), and `1440px` (`44px`) in EN & VI with zero pill overlap |
| **P0-09** | `components/sections/ContactSection.tsx` | Tight `-0.025em` tracking cramped uppercase poster headline & VI diacritics | Changed poster headline tracking to `tracking-[0.01em]` | Computed `fontSize: "88px"`, `letterSpacing: "0.88px"` (`0.88 / 88 = 0.01em`) in EN & VI |
| **P0-10** | `app/layout.tsx`, `app/globals.css` | Self-referencing `--font-sans` / `--font-mono` variables caused fallback to system fonts | Renamed `next/font` CSS variables to `--font-be-vietnam` and `--font-jetbrains`; switched `globals.css` to `@theme inline` referencing them | Compiled CSS (`out/_next/static/chunks/421udf_x-56ei.css`) contains `--font-be-vietnam`, `--font-jetbrains`, `--font-newsreader` with zero self-reference; `document.fonts` & `getComputedStyle` confirm `Be Vietnam Pro`, `JetBrains Mono`, and `Newsreader` loaded |
| **P0-11** | `SelectedWorksSection.tsx`, `Footer.tsx`, `app/globals.css` | (a) Laptop scroll transform conflicted with `animate`/`whileHover` and trapped `z-10`; (b) Footer edges misaligned 32px at `1344px+`; (c) Motion elements risked printing faded | (a) Wrapped Laptop in outer `motion.div` (`y`/`scale` + `zIndex` `40` on focus/hover) and inner `motion.div` (interactive focus/hover); (b) Moved `px-4 sm:px-6 lg:px-8` to Footer's inner `max-w-7xl` container; (c) Added `[style*="opacity"] { opacity: 1 !important; transform: none !important; }` in `@media print` | (a) Laptop outer `zIndex` `10` → `40` on click/hover above Tablet (`20`) & Phone (`30`), returns to `10` on unfocus; (b) `footer > div.max-w-7xl` `left`/`right` match main sections identically across all viewports; (c) Under `@media print`, `66/66` `[style*="opacity"]` elements compute `opacity: "1"`, `transform: "none"` |
| **P0-12** | `SelectedWorksSection.tsx`, `lib/i18n.ts` | `KitchenDispatchLaptopMockup` contained fake URL, invented telemetry, and 3 mock order cards | Scrubbed all invented telemetry (`14 Tables`, `18 Active`, `90d Rev +28.4%`, `WebSocket Live`), `#1048`/`#1049`/`#1050`, and `saigonsavory.internal/kitchen-portal`; replaced with honest `portfolio-data.ts` modules + localized `t.works.uiConceptBadge` (`"UI concept"` / `"Mô phỏng UI"`) | Live EN/VI DOM displays honest modules (`Django REST · 26 APIs`, `Customer & Kitchen Portals`, `MoMo & Stripe Webhooks`, `Firebase Real-time Chat`, `90-Day Revenue Analytics`) + localized badge with zero forbidden mock strings |

---

## 3. Live Viewport & Locale Matrix (`out/` Served Under `/dev-portfolio/`)

- **Console & Network:** `0` console errors, `0` console warnings across all tested viewports, locales, interactions, and `@media print`; `105/105` HTTP requests returned `200 OK` (zero 404s).

| Locale | Viewport | `scrollWidth <= innerWidth` | `Technical Matrix` Lines / Size | Pill Overlap | Footer vs Section `left..right` |
| --- | --- | --- | --- | --- | --- |
| EN | `1024x768` | `1019 <= 1024` (**PASS**) | `1` line (`getClientRects().length === 1`, `36px`) | `false` (`h2: 39..494`, `pill: 744..980`) | `0..1019.2` = `0..1019.2` |
| EN | `1280x800` | `1275 <= 1280` (**PASS**) | `1` line (`getClientRects().length === 1`, `44px`) | `false` (`h2: 41..520`, `pill: 662..898`) | `0..1275.2` = `0..1275.2` |
| EN | `1440x900` | `1435 <= 1440` (**PASS**) | `1` line (`getClientRects().length === 1`, `44px`) | `false` (`h2: 119..599`, `pill: 744..980`) | `77.6..1357.6` = `77.6..1357.6` |
| EN | `375x812` | `370 <= 375` (**PASS**) | — (Mobile layout) | — | `0..370.4` = `0..370.4` |
| VI | `1024x768` | `1019 <= 1024` (**PASS**) | `1` line (`getClientRects().length === 1`, `36px`) | `false` | `0..1019.2` = `0..1019.2` |
| VI | `1280x800` | `1275 <= 1280` (**PASS**) | `1` line (`getClientRects().length === 1`, `44px`) | `false` | `0..1275.2` = `0..1275.2` |
| VI | `1440x900` | `1435 <= 1440` (**PASS**) | `1` line (`getClientRects().length === 1`, `44px`) | `false` | `77.6..1357.6` = `77.6..1357.6` |
| VI | `375x812` | `370 <= 375` (**PASS**) | — (Mobile layout) | — | `0..370.4` = `0..370.4` |

---

## 4. UI Finish Gate & Empirical Challenge Summary

- **UI Finish Gate (`PASS`):** Verified typography hierarchy (`Newsreader` serif display, `Be Vietnam Pro` body, `JetBrains Mono` technical metadata), single-line `Technical Matrix` / `Ma trận Công nghệ` alignment at `1024px`/`1280px`/`1440px`, breathing `0.01em` uppercase Contact poster tracking, calm solid-dot Hero status pill, crisp Footer edge alignment, and clean honest `KitchenDispatchLaptopMockup` presentation with localized `"UI concept"` / `"Mô phỏng UI"` badge.
- **Empirical Scrub & i18n Symmetry (`PASS`):**
  - **Forbidden strings:** `0` matches across `app/`, `components/`, `data/`, `lib/`, and live EN/VI DOM for `"Final-year"`, `"final-year"`, `"sinh viên năm cuối"`, `"Kỹ sư Khoa học Máy tính năm cuối"`, `"Production REST APIs"`, `"REST API Production"`, `#1048`, `#1049`, `#1050`, `14 Tables`, `18 Active`, `90d Rev +28.4%`, `WebSocket Live`, `saigonsavory.internal/kitchen-portal`, and `window.print`.
  - **Component localization:** `0` hardcoded user-facing strings in the 6 modified components (`HeroSection.tsx`, `EducationSection.tsx`, `SectionHeading.tsx`, `ContactSection.tsx`, `SelectedWorksSection.tsx`, `Footer.tsx`).
  - **i18n key-tree symmetry:** `lib/i18n.ts` contains `105` leaf keys in `en` and `105` leaf keys in `vi` with `0` key-tree diffs (`onlyEn: []`, `onlyVi: []`).
