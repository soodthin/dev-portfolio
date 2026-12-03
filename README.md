# Developer Portfolio — Abyssal Void Edition

A dark-only, high-performance software engineer portfolio built with **Next.js 16 (App Router, Static Export)**, **React 19**, **TypeScript (strict)**, **Tailwind CSS v4**, **Motion**, and **Lenis**.

Designed around the dark-only **Abyssal Void (`#03060C`) + Electric Ice-Cyan (`#0EA5E9`)** visual system:
* **Abyssal Void Dark Palette**: Dedicated dark-only design tokens (`#03060C` canvas, `#0A1120` surface, `#F0F7FF` text, `#0EA5E9` accent) calibrated for WCAG AA/AAA contrast with a server-rendered `html.dark` root and zero flash.
* **Bilingual EN / VI Support**: Instant English / Vietnamese locale toggling with `localStorage` persistence (`soodfolio-lang`) and synchronized `Newsreader`, `Be Vietnam Pro`, and `JetBrains Mono` typography.
* **GPU-Composited Motion & Smooth Scroll**: `motion/react` animations with `prefers-reduced-motion` support paired with `lenis` smooth scrolling and modal scroll-lock synchronization.
* **Interactive Product Showcases**: 5-stage BW Industrial FinTech pipeline visualization, interactive `ProjectLightbox` screenshot gallery, live Saigon clock, and contextual skills matrix.
* **Cross-Platform Metadata, PWA & SEO**: `Viewport`, `OpenGraph`, `Twitter` (`summary_large_image`), `Person` JSON-LD structured data, `manifest.webmanifest`, `icon.svg`, `robots.txt`, and `sitemap.xml` configured for `/dev-portfolio/`.
* **Automated GitHub Pages CI/CD**: Static site generation (`output: 'export'`, `basePath: '/dev-portfolio'`) deployed via GitHub Actions.

---

## Architecture & Project Structure

```
dev-portfolio/
├── .github/
│   └── workflows/
│       └── deploy.yml                  # GitHub Actions CI/CD to deploy ./out to GitHub Pages
├── app/
│   ├── globals.css                     # Tailwind v4 @theme Abyssal Void tokens & animations
│   ├── layout.tsx                      # Root Layout, Viewport, OG/Twitter/PWA metadata & Person JSON-LD
│   └── page.tsx                        # Main portfolio composition & lightbox state
├── components/
│   ├── layout/
│   │   ├── BackToTop.tsx               # Floating return-to-top control
│   │   ├── Footer.tsx                  # Editorial footer with live Saigon clock
│   │   ├── Header.tsx                  # Responsive sticky navigation & EN/VI toggle
│   │   └── SectionTracker.tsx          # Active section indicator synced with scroll-spy
│   ├── motion/
│   │   ├── GrainOverlay.tsx            # Subtle tactile film-grain overlay
│   │   ├── MagneticButton.tsx          # Pointer-reactive magnetic CTA wrapper
│   │   ├── MotionConfigProvider.tsx    # Global Motion reduced-motion configuration
│   │   ├── RollingCounter.tsx          # Viewport-triggered numeric counter
│   │   ├── ScrollDepthWrapper.tsx      # Section scroll depth parallax wrapper
│   │   └── ScrollProgress.tsx          # Top scroll progress indicator
│   ├── providers/
│   │   ├── PortfolioProvider.tsx       # EN/VI locale state, toast, and scroll-spy context
│   │   └── SmoothScrollProvider.tsx    # Lenis smooth scroll lifecycle
│   ├── sections/
│   │   ├── CapabilitiesSection.tsx     # Categorized technical skills & usage contexts
│   │   ├── ContactSection.tsx          # Direct email copy, print/PDF resume & social links
│   │   ├── EducationSection.tsx        # HCMCOU degree, coursework & language proficiency
│   │   ├── FlexiConnectShowcase.tsx    # Featured FlexiConnect Web showcase card
│   │   ├── HeroSection.tsx             # Hero identity, video/poster banner & portrait frame
│   │   ├── SelectedWorksSection.tsx    # Project showcase cards & gallery triggers
│   │   └── WorkHistorySection.tsx      # BW Industrial experience & 5-stage pipeline
│   └── ui/
│       ├── GlobalToast.tsx             # Accessible toast notification banner
│       ├── Icons.tsx                   # Lucide React UI icons
│       ├── ProjectLightbox.tsx         # Full-screen screenshot viewer with keyboard & touch nav
│       ├── SaigonLiveClock.tsx         # Real-time GMT+7 Ho Chi Minh City clock
│       ├── SectionHeading.tsx          # Numbered editorial section header
│       ├── SpotlightSurface.tsx        # Pointer-tracked subtle surface sheen
│       └── TechIcons.tsx               # Simple Icons technology badges
├── data/
│   └── portfolio-data.ts               # Centralized EN/VI portfolio content
├── docs/
│   ├── images/                         # Reference screenshots
│   ├── reviews/                        # Responsive UX & cross-device audit reports
│   └── security/                       # Pre-deploy security audit report
├── lib/
│   ├── asset.ts                        # getAssetPath helper for /dev-portfolio basePath
│   └── i18n.ts                         # English & Vietnamese UI dictionary
├── public/
│   ├── docs/                           # Static resume PDF assets
│   ├── images/                         # Avatar, hero poster, FlexiConnect & restaurant screenshots
│   ├── videos/                         # Hero ambient video
│   ├── icon.svg                        # Abyssal Void SVG favicon & PWA icon
│   ├── manifest.webmanifest            # Static PWA manifest scoped to /dev-portfolio/
│   ├── robots.txt                      # Search crawler directives
│   └── sitemap.xml                     # Canonical XML sitemap
├── types/
│   └── portfolio.ts                    # Strict TypeScript interfaces & models
└── next.config.ts                      # Next.js static export ('output: export', '/dev-portfolio')
```

---

## Getting Started Locally

### Prerequisites
* **Node.js** v20+ (CI uses Node 24)
* **npm**

### Installation & Run
```bash
# 1. Clone repository
git clone https://github.com/soodthin/dev-portfolio.git
cd dev-portfolio

# 2. Install dependencies
npm install

# 3. Start local development server (port 3002)
npm run dev
```

Open [http://localhost:3002](http://localhost:3002) with your browser to view the application.

### Verification & Production Build
```bash
npm run lint
npx tsc --noEmit
npm run build
```
`npm run build` generates the static HTML/CSS/JS export inside `out/` with `/dev-portfolio/` asset prefixes.

---

## How to Personalize Your Portfolio

All personal information, links, projects, and skills are organized into:
* [`data/portfolio-data.ts`](data/portfolio-data.ts): Profile details, experience pipeline stages, projects, education, and skills (`en` and `vi`).
* [`lib/i18n.ts`](lib/i18n.ts): English and Vietnamese UI copy and section labels.

1. **Avatar & Media**: Place portrait and project images in `public/images/` and reference them with leading slashes (e.g. `'/images/avatar-cutout.webp'`) via `getAssetPath`.
2. **Projects**: Add or edit entries in `projects` with live demo URLs, GitHub repositories, metrics, and screenshots.
3. **Skills & Experiences**: Update `skills` and `experiences` in both `portfolioDataEn` and `portfolioDataVi`.

---

## Deploying to GitHub Pages

1. Push changes to the `main` branch:
   ```bash
   git add .
   git commit -m "feat: update portfolio"
   git push origin main
   ```
2. On GitHub, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` builds `./out` via `.github/workflows/deploy.yml` and publishes to:
   `https://soodthin.github.io/dev-portfolio/`
