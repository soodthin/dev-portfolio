# 🚀 Lộ Trình Xây Dựng Dev Portfolio (GitHub Pages & Abyssal Void Edition)

Tài liệu này đóng vai trò vừa là **kế hoạch dự án (Checklist)**, vừa là **sổ tay kiến trúc (Knowledge Base)** đồng bộ trực tiếp với mã nguồn hiện tại của `dev-portfolio`.

---

## 📌 Định Hướng Thiết Kế & Công Nghệ

| Tiêu chí | Quyết định | Giải thích chi tiết |
| :--- | :--- | :--- |
| **Nền tảng Deploy** | **GitHub Pages** | Deploy tự động thông qua GitHub Actions (`.github/workflows/deploy.yml`), xuất static HTML (`output: 'export'`, `basePath: '/dev-portfolio'`), chạy 24/7 trên CDN GitHub Pages. |
| **Phong cách UI** | **Abyssal Void (Dark-Only)** | Bảng màu tối độc tôn `#03060C` (`--bg`), `#0A1120` (`--surface-1`), `#F0F7FF` (`--text`) và điểm nhấn Electric Ice-Cyan `#0EA5E9` (`--accent`) đạt chuẩn tương phản WCAG AA/AAA, hỗ trợ song ngữ Anh / Việt (`EN / VI`). |
| **Hình ảnh & Media** | **Portrait Frame & Lightbox** | Ảnh chân dung `avatar-cutout.webp`, hero video/poster (`hero-banner-poster.webp`) và trình xem ảnh `ProjectLightbox` toàn màn hình hỗ trợ bàn phím và thao tác chạm. |
| **Ngôn ngữ** | **TypeScript (Strict)** | Định nghĩa Type rõ ràng trong `types/portfolio.ts`, không dùng `any`. |
| **Framework & Motion** | **Next.js 16 + React 19 + Tailwind CSS v4 + Motion + Lenis** | App Router tĩnh, `motion/react` tối ưu GPU kết hợp `lenis` smooth scroll, `lucide-react` và `simple-icons`. |

---

## 🗺️ 5 Giai Đoạn Thực Hiện

```mermaid
flowchart TD
    G1["Giai đoạn 1: Cấu hình Next.js Static Export & CI/CD"] --> G2["Giai đoạn 2: TypeScript Models & Dữ liệu Song ngữ"]
    G2 --> G3["Giai đoạn 3: Kiến trúc Layout, Sections & Motion/Lenis"]
    G3 --> G4["Giai đoạn 4: Metadata Đa nền tảng, PWA/SEO & Kiểm tra Build"]
    G4 --> G5["Giai đoạn 5: Kiểm toán Bảo mật, Tài liệu & Deploy GitHub Pages"]
```

---

### 🟢 Giai đoạn 1: Cấu hình Next.js Static Export & CI/CD
> **Mục tiêu**: Chuẩn bị dự án Next.js 16 xuất static HTML hoàn chỉnh cho GitHub Pages với subpath `/dev-portfolio`.

- [x] **1.1. Cấu hình `next.config.ts` & `lib/asset.ts`**:
  - Bật `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`.
  - Cấu hình `basePath: '/dev-portfolio'` và `assetPrefix: '/dev-portfolio'` khi `NODE_ENV === 'production'`, đồng bộ qua hàm `getAssetPath`.
- [x] **1.2. Tạo GitHub Actions workflow (`.github/workflows/deploy.yml`)**:
  - Tự động chạy `npm ci` và `next build` trên Node 24, upload `./out` và deploy lên GitHub Pages khi push nhánh `main`.
- [x] **1.3. Cài đặt các package cốt lõi**:
  - `next` (`16.3.7`), `react` (`19.2.8`), `react-dom` (`19.2.8`), `motion`, `lenis`, `lucide-react`, `simple-icons`, `tailwindcss` v4, `@tailwindcss/postcss`.

---

### 🟢 Giai đoạn 2: Thiết kế Type Models & Cấu trúc Dữ liệu Song ngữ
> **Mục tiêu**: Xây dựng nguồn dữ liệu tập trung với TypeScript strict trước khi lắp ráp giao diện.

- [x] **2.1. Tạo `types/portfolio.ts`**:
  - Định nghĩa các interface: `Profile`, `Project`, `SkillCategory`, `Experience`, `PipelineStage`, `Education`, `SocialLink`, `PortfolioData`.
- [x] **2.2. Tạo `data/portfolio-data.ts` & `lib/i18n.ts`**:
  - Đồng bộ song ngữ `EN / VI` (`portfolioDataEn`, `portfolioDataVi`) và từ điển giao diện `translations`.
- [x] **2.3. Chuẩn bị tài nguyên trong `public/`**:
  - `public/images/` (`avatar-cutout.webp`, `hero-banner-poster.webp`, `flexiconnect/`, `restaurant/`), `public/videos/hero-banner.mp4`, `public/docs/`.

---

### 🟢 Giai đoạn 3: Kiến trúc Layout, Sections & Motion / Lenis
> **Mục tiêu**: Lắp ráp kiến trúc component mô-đun trên nền tối Abyssal Void đa thiết bị.

- [x] **3.1. Providers (`components/providers/`)**:
  - `PortfolioProvider.tsx`: Quản lý ngôn ngữ `en` / `vi` (`soodfolio-lang`), đồng bộ scroll-spy giữa `Header` và `SectionTracker`, thông báo toast và gắn `html.dark`.
  - `SmoothScrollProvider.tsx`: Khởi tạo `lenis` cuộn mượt toàn trang.
- [x] **3.2. Layout & Navigation (`components/layout/`)**:
  - `Header.tsx`, `Footer.tsx`, `SectionTracker.tsx`, `BackToTop.tsx` cùng `SaigonLiveClock.tsx` trong `components/ui/`.
- [x] **3.3. Motion Primitives (`components/motion/`)**:
  - `MotionConfigProvider.tsx`, `GrainOverlay.tsx`, `MagneticButton.tsx`, `RollingCounter.tsx`, `ScrollDepthWrapper.tsx`, `ScrollProgress.tsx`.
- [x] **3.4. Portfolio Sections (`components/sections/`) & UI (`components/ui/`)**:
  - `HeroSection.tsx`: Giới thiệu định danh, avatar cutout, video/poster nền và CTA.
  - `WorkHistorySection.tsx`: Kinh nghiệm thực tập tại BW Industrial Development JSC với pipeline 5 giai đoạn tương tác.
  - `SelectedWorksSection.tsx` & `FlexiConnectShowcase.tsx`: Trình bày 3 dự án chính kèm `ProjectLightbox.tsx` xem ảnh chi tiết.
  - `CapabilitiesSection.tsx`, `EducationSection.tsx`, `ContactSection.tsx` với `SpotlightSurface.tsx`, `GlobalToast.tsx`, `Icons.tsx`, `TechIcons.tsx`.

---

### 🟢 Giai đoạn 4: Metadata Đa nền tảng, PWA/SEO & Kiểm tra Build
> **Mục tiêu**: Đảm bảo chia sẻ liên kết, PWA, SEO và static export `out/` hoạt động chính xác trên mọi nền tảng.

- [x] **4.1. Cross-Platform Metadata & JSON-LD (`app/layout.tsx`)**:
  - Export `viewport: Viewport` (`viewportFit: 'cover'`, `themeColor: '#03060C'`, `colorScheme: 'dark'`).
  - Cấu hình `metadataBase`, `alternates.canonical`, `openGraph`, `twitter` (`summary_large_image`), `icons`, `manifest` tương thích subpath `/dev-portfolio/` và schema `Person` JSON-LD thoát ký tự `<` (`\u003c`).
- [x] **4.2. Tài nguyên PWA & SEO tĩnh (`public/`)**:
  - `public/manifest.webmanifest` (`start_url: "/dev-portfolio/"`, `scope: "/dev-portfolio/"`), `public/icon.svg`, `public/robots.txt`, `public/sitemap.xml`.
- [x] **4.3. Kiểm tra chất lượng**:
  - Chạy `npm run lint`, `npx tsc --noEmit`, `npm run build` và kiểm tra trực tiếp thư mục `out/`.

---

### 🟢 Giai đoạn 5: Kiểm toán Bảo mật, Tài liệu & Deploy GitHub Pages
> **Mục tiêu**: Hoàn tất rà soát bảo mật tiền triển khai và đồng bộ toàn bộ tài liệu dự án.

- [x] **5.1. Rà soát UX đa thiết bị & bảo mật (`docs/reviews/`, `docs/security/`)**.
- [x] **5.2. Đồng bộ `data/portfolio-data.ts`, `README.md` và `ROADMAP.md` theo đúng mã nguồn thực tế**.
- [x] **5.3. Triển khai trên GitHub Pages qua `.github/workflows/deploy.yml`**.

---

## 📝 Nhật Ký Tiến Độ (Progress Log)
* **Kiến trúc hiện tại**: Next.js 16 (Static Export) + React 19 + TypeScript Strict + Tailwind CSS v4 + Motion + Lenis.
* **Hệ thống giao diện**: Dark-only Abyssal Void (`#03060C`) + Electric Ice-Cyan (`#0EA5E9`), hỗ trợ song ngữ EN/VI, `ProjectLightbox`, pipeline 5 giai đoạn và metadata OpenGraph/Twitter/PWA/JSON-LD hoàn chỉnh cho `/dev-portfolio/`.
