# Phase M1b Handoff — Media & Mobile LCP Optimization

**Project:** `d:\Project\dev-portfolio` (Next.js 16.3.7 static export under `/dev-portfolio/`)  
**Date:** 2026-12-09  
**Status:** **PASS** (Ready for Phase M2 / Git Commit)

---

## 1. Cumulative Progress

| Phase | Scope | Verification | Status |
| :--- | :--- | :--- | :--- |
| **P0** | 12 pre-existing content, font, CV, layout & print fixes (`docs/reviews/p0-fixes-audit.md`) | `lint`, `tsc`, `build`, Playwright Desktop + Mobile (EN/VI) | **PASS** (uncommitted) |
| **M0 + M1** | Shared hooks (`lib/hooks/`), single-source chapters (`lib/chapters.ts`), mobile scroll/GPU/blur wins | `lint`, `tsc`, `build`, Playwright `390px` & `1440px` | **PASS** (uncommitted) |
| **M1b** | Local CLI media compression (`ffmpeg`, `cwebp`), `ResponsiveImg`, mobile hero video wiring | `lint`, `tsc`, `build`, Playwright `390px` & `1440px` | **PASS** (uncommitted) |

---

## 2. Phase M1b Changes

### Code & Components
- **Created** `components/ui/ResponsiveImg.tsx`:
  - Plain `<img>` resolved via `getAssetPath()`.
  - Automatically generates `srcSet` (`-640.webp 640w` + full `.webp`) when `has640` is enabled.
  - Defaults to `decoding="async"` and `loading="lazy"` for non-LCP project screenshots; sets `loading="eager"` and `fetchPriority="high"` only when `priority={true}`.
- **Updated** `data/portfolio-data.ts`:
  - Switched `COMMON_PROJECT_SCREENSHOTS` `src` paths from `.png`/`.jpg` to `.webp` (no text copy altered).
- **Updated** `components/sections/HeroSection.tsx`:
  - `videoSrc` selects `getAssetPath('/videos/hero-banner-mobile.mp4')` when `!isMdUp` and `getAssetPath('/videos/hero-banner.mp4')` when `isMdUp`.
  - Preserves the `isClient` SSR mount gate (`out/index.html` contains `0` `<video>` tags) and binds `<video key={videoSrc} src={videoSrc}>` directly so only one `.mp4` is ever requested per viewport.
- **Updated** `components/sections/FlexiConnectShowcase.tsx`:
  - Wired `ResponsiveImg` (`loading="lazy"`) for mobile and desktop/tablet coverflow screenshots.
- **Updated** `components/sections/SelectedWorksSection.tsx`:
  - Wired `ResponsiveImg` (`has640={false}`, `loading="lazy"`) for Project 02 tablet & phone mockups.

### Media Assets Generated (`ffmpeg 9.1` & `cwebp 1.6.0`)
- **Hero Video (`ffmpeg` 720p H.264, `-crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart -an`):**
  - `public/videos/hero-banner.mp4` (`2560x1440`): `5,232,356` bytes (unchanged, desktop)
  - `public/videos/hero-banner-mobile.mp4` (`1280x720`): **`304,315` bytes** (`-94.2%`, mobile)
- **Hero & OG Assets (kept intact):**
  - `public/images/avatar-cutout.webp`: `35,090` bytes (`575x1024`, `<= 640px` wide so no upscaled `-640.webp` created)
  - `public/images/hero-banner-poster.webp`: `344,264` bytes (`2560x1440`, kept for OpenGraph/Twitter & SSR fallback)
- **FlexiConnect Screenshots (`cwebp -q 80` + `-resize 640 0 -q 80`):**
  - `1-job-search.png` (`139,398` B) -> `.webp` (`64,164` B), `-640.webp` (`11,294` B)
  - `2-job-detail-map.png` (`600,116` B) -> `.webp` (`119,218` B), `-640.webp` (`22,832` B)
  - `3-candidate-profile.png` (`265,113` B) -> `.webp` (`75,716` B), `-640.webp` (`13,732` B)
  - `4-ai-interview.png` (`237,571` B) -> `.webp` (`20,562` B), `-640.webp` (`8,610` B)
  - `5-ai-feedback.png` (`247,297` B) -> `.webp` (`24,016` B), `-640.webp` (`8,868` B)
  - `6-admin-dashboard.png` (`194,753` B) -> `.webp` (`20,438` B), `-640.webp` (`8,758` B)
  - `7-post-job.png` (`209,329` B) -> `.webp` (`17,360` B), `-640.webp` (`6,578` B)
  - `8-auth-portal.png` (`493,097` B) -> `.webp` (`49,872` B), `-640.webp` (`9,212` B)
- **Saigon Savory Screenshots (`cwebp -q 80`; native widths `349–496px`, no upscaled `-640.webp`):**
  - `1-menu-home.jpg` (`154,186` B) -> `.webp` (`59,282` B)
  - `2-dish-detail.png` (`248,403` B) -> `.webp` (`39,760` B)
  - `3-cart-checkout.png` (`103,927` B) -> `.webp` (`29,080` B)
  - `4-order-momo.png` (`54,867` B) -> `.webp` (`20,496` B)
  - `5-reviews.png` (`29,695` B) -> `.webp` (`16,910` B)
  - `6-auth-login.png` (`46,741` B) -> `.webp` (`17,882` B)

---

## 3. Verification Results

### Static & Build Checks
- `npm run lint`: **PASS** (`0` errors, `0` warnings)
- `npx tsc --noEmit`: **PASS** (exit `0`)
- `npm run build`: **PASS** (Next.js 16.3.7 Turbopack static export `out/`)
- `out/index.html` `<video>` count: `0`
- Constraints: `next.config.ts` untouched (`0` changes); `package.json` & `package-lock.json` contain only the prior P0 `3.1.0` version bump.

### Playwright Runtime & Network Payload (`out/` served at `/dev-portfolio/` with `206` Range support)

| Metric (Initial Load) | Mobile (`390x844`) | Desktop (`1440x900`) |
| :--- | ---: | ---: |
| **Total transferred bytes** | `2,367,158` B (`2.26 MiB`) | `7,295,199` B (`6.96 MiB`) |
| **Image bytes** | `379,857` B | `379,857` B |
| **Video bytes** | `304,315` B | `5,232,356` B |
| **`.mp4` requested** | Only `/dev-portfolio/videos/hero-banner-mobile.mp4` (`1280x720`, `readyState: 4`) | Only `/dev-portfolio/videos/hero-banner.mp4` (`2560x1440`, `readyState: 4`) |
| **Broken images / 404s / Console errors** | `0` / `0` / `0` | `0` / `0` / `0` |

- Scroll + `ProjectLightbox` verification:
  - Mobile (`390x844`): visible page images (`2/2`) and lightbox images (`9/9`) loaded (`naturalWidth > 0`), `0` 404s.
  - Desktop (`1440x900`): visible page images (`11/11`) and lightbox images (`9/9`) loaded (`naturalWidth > 0`), horizontal overflow `false`, footer height `81px`, `0` 404s.

---

## 4. Notes & Next Steps
- **Untracked temp file:** `codebase.xml` in the repository root is still untracked (generated earlier via `repomix`); remove it before committing if it should not be tracked in Git.
- **Packaging policy:** Per `AGENTS.md`, do **not** generate or overwrite zip archives in `dist/`; commit source/resource files directly when ready.
- **Ready for:** Git commit/push of `P0 + M0 + M1 + M1b` or proceeding to **Phase M2** of the Adaptive Mobile Shell refactor.
