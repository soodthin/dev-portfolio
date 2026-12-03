# ProjectLightbox & ContactSection Responsive UX & Accessibility Audit

### 🧱 UI Finish Gate: PASS

**Examined Scope:**
- Live static production export (`out/` served at `http://127.0.0.1:4175/dev-portfolio/` with `/dev-portfolio` `basePath` mapping) in both **EN** and **VI** across `360x800`, `375x812`, `768x1024`, and `1440x900` (including landscape `FlexiConnect` `01 / 08` and portrait `T-Restaurant` smartphone `02 / 06` lightboxes).
- Source files audited against `ORIGINAL_REQUEST.md`, `SPEC.md`, and `/ui-finish-gate`:
  - `components/ui/ProjectLightbox.tsx`
  - `components/sections/ContactSection.tsx`
  - Supporting integration verified in `app/page.tsx`, `app/globals.css`, `components/motion/MagneticButton.tsx`, `components/ui/GlobalToast.tsx`, `components/providers/SmoothScrollProvider.tsx`, `lib/i18n.ts`, and `data/portfolio-data.ts`.

---

## Live Browser Measurements (Static Export `out/`)

### 1. `ContactSection.tsx` Across Viewports (EN & VI)

| Viewport | Lang | `docScrollW / winInnerW` | Horizontal Overflow | Primary CTAs (`Copy Email` / `Print Resume`) | 4 Social Channels Layout | `"Số điện thoại"` / `"Phone"` Fit |
|---|---|---|---|---|---|---|
| `360x800` | EN | `355 / 360` | None (`false`) | Full-width `318x47px`, `318x49px` (`actionBarWidth: 318px`) | `2x2` grid (`154x44px` cells) | `1` line, `scrollW === clientW` (`155`) |
| `360x800` | VI | `355 / 360` | None (`false`) | Full-width `318x47px`, `318x49px` (`actionBarWidth: 318px`) | `2x2` grid (`154x44px` cells) | `"Số điện thoại"`: `1` line (`lineCount: 1`), `overflowsSelf: false` |
| `375x812` | EN | `370 / 375` | None (`false`) | Full-width `333x47px`, `333x49px` (`actionBarWidth: 333px`) | `2x2` grid (`162x44px` cells) | `1` line, `overflowsSelf: false` |
| `375x812` | VI | `370 / 375` | None (`false`) | Full-width `333x47px`, `333x49px` (`actionBarWidth: 333px`) | `2x2` grid (`162x44px` cells) | `"Số điện thoại"`: `1` line, `overflowsSelf: false` |
| `768x1024` | EN & VI | `763 / 768` | None (`false`) | Inline `sm:w-auto` (`156–210px` × `47–49px`) | Inline `sm:flex` (`103–147px` × `49px`) | `1` line, wraps cleanly below primary CTAs |
| `1440x900` | EN & VI | `1435 / 1440` | None (`false`) | Inline `sm:w-auto` (`159–213px` × `48–50px`) | Inline `sm:flex` (`103–148px` × `49–50px`) | Single unified horizontal dock (`y: 603–616px`) |

### 2. `ProjectLightbox.tsx` Geometry, Touch Targets & Safe-Area (EN & VI)

| Viewport | Lang | Case (Landscape / Portrait) | Close / Prev / Next Size | Thumbs Size | Prev/Next Overlap `<img>` | `touch-action` | Safe-Area & Overflow |
|---|---|---|---|---|---|---|---|
| `360x800` | EN & VI | Flexi (`01/08`) & T-Rest (`02/06` portrait) | `75x44` / `44x44` / `44x44` | `56x44px` (all `>=44x44`) | `false` (`prevY: 567–586 > imgBottom: 477–537`) | `pan-y` | `env(safe-area-inset-top/bottom/left/right)` active; `dialogOverflow: false` |
| `375x812` | EN & VI | Flexi (`01/08`) & T-Rest (`02/06` portrait) | `75x44` / `44x44` / `44x44` | `56x44px` (all `>=44x44`) | `false` (`prevY: 579–598 > imgBottom: 491–547`) | `pan-y` | Caption unclipped (`captionClipped: false`); `dialogOverflow: false` |
| `768x1024` | EN & VI | Flexi (`01/08`) & T-Rest (`02/06` portrait) | `75x44` / `48x48` / `48x48` | `56x44px` (all `>=44x44`) | T-Rest portrait: `false`; Flexi wide: `true` (outer `23px` edge, see Non-Blocking Note 1) | `pan-y` | `sm:left-4` / `sm:right-4` side positioning; `dialogOverflow: false` |
| `1440x900` | EN & VI | Flexi (`01/08`) & T-Rest (`02/06` portrait) | `75x44` / `48x48` / `48x48` | `56x44px` (all `>=44x44`) | `false` (`prevRight: 64 < imgX: 418`, `nextX: 1371 > imgRight: 1018`) | `pan-y` | `dialogOverflow: false`; clean desktop framing |

*(Note: `docScrollW` is `5px` below `winInnerW` on Windows Chromium due to the custom `5px` scrollbar in `app/globals.css:70-71`; zero horizontal overflow occurs at any breakpoint.)*

---

## Detailed Finish-Gate & Requirement Audit

### 1. Anti-Generic Check (`PASS`)
- **`ProjectLightbox.tsx:243-379`**: Uses the portfolio's abyssal `#03060C/95` obsidian backdrop, sharp hairline dividers (`border-white/10`), monospace `01 / 08` counter chip in `var(--accent)`, and Newsreader serif title paired with a restrained thumbnail rail. No nested card-in-card clutter or decorative glow slop.
- **`ContactSection.tsx:437-571`**: Combines the 3-layer Canvas 2D starfield, live Ho Chi Minh City GMT+7 clock, kinetic Newsreader headline, and unified pill dock (`bg-[var(--accent-deep)]` primary CTA + hairline secondary/channel pills).

### 2. Typographic Rhythm & Hairline Hierarchy (`PASS`)
- Clear scale contrast between the display headline (`text-4xl sm:text-6xl ... xl:text-[5.5rem]`), chapter eyebrow (`text-xs uppercase tracking-widest`), and compact `13px`/`14px` button/channel labels (`ContactSection.tsx:452,468,554`).
- Lightbox maintains crisp visual hierarchy across `01 / 08` (`font-mono text-xs text-[var(--accent)]`), modal title (`font-serif text-lg text-white`), metadata (`text-white/50`), and bottom caption (`font-serif text-sm` + `text-xs text-white/70`).

### 3. Viewport & Ergonomics (`PASS`)
- **`ProjectLightbox.tsx:248, 280, 301, 308-332, 338, 356`**:
  - `<640px` stage stacks the screenshot (`max-h-[52vh]`, `w-auto h-auto max-w-full object-contain`) above a dedicated centered Prev/Next row (`flex sm:contents items-center justify-center gap-4`), completely preventing overlap on mobile (`360px`, `375px`).
  - Close (`75x44px`), Prev/Next (`44x44px` mobile / `48x48px` `sm+`), and all Thumbnail buttons (`56x44px` tap wrapper around `48x32px` preview) meet or exceed `44x44px`.
  - Safe-area inset padding (`env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`, `env(safe-area-inset-left/right)`) is applied to both the top header bar and bottom drawer.
- **`ContactSection.tsx:483, 487, 520, 525, 539, 548, 554`**:
  - Both `MagneticButton` wrappers pass `className="w-full sm:w-auto"` with `w-full` on their inner buttons, aligning `Copy Email` and `Print / Save Resume` at exact `100%` container width on `<640px` and collapsing to compact inline pills from `640px` upward.
  - The 4 social links use `w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap` with `px-3.5 sm:px-5 py-3 sm:py-3.5 min-h-[44px]` and `text-[13px] sm:text-sm`, fitting `"Số điện thoại"` cleanly on one line at `360px` (`154px` cell, zero wrapping, zero page overflow).

### 4. Interactive Affordances, Focus Trap & Gesture Integrity (`PASS`)
- **Initial mount & Focus Lifecycle (`ProjectLightbox.tsx:79-97`)**:
  - Verified on initial page load (`isOpen === false`): `document.activeElement` remains `BODY`.
  - Opening focuses `closeButtonRef` (`Close modal (Esc)`).
  - Verified live across 14 `Tab` presses and 14 `Shift+Tab` presses: focus remains strictly trapped inside `[role="dialog"]` (`tabEscaped: false`, `shiftTabEscaped: false`).
  - Verified `Escape`, `ArrowRight`, and `ArrowLeft`: `ArrowRight` advances `01 / 08` -> `02 / 08`, `ArrowLeft` returns to `01 / 08`, `Escape` closes the modal and restores focus to the connected triggering element (`Phóng to ảnh màn hình` / `Customer Mobile App (Smartphone)`).
- **Touch Swipe & `didSwipeRef` Backdrop Guard (`ProjectLightbox.tsx:170-222, 276`)**:
  - Stage enforces `touchAction: 'pan-y'` and uses refs (`pointerStartRef`, `didSwipeRef`, `didSwipeTimerRef`) with zero per-pixel React re-renders.
  - Verified live: pointer swipe left on the stage advances `01 / 08` -> `02 / 08` and suppresses an immediate synthetic `click` on the stage backdrop (`stillOpenImmediately: true`).
- **Backdrop Click vs Content Click Isolation (`ProjectLightbox.tsx:238, 247, 293-302, 312, 324, 337`)**:
  - `e.stopPropagation()` is scoped to the Header Bar, Bottom Drawer, Prev/Next buttons, and `<Image>` itself (no `stopPropagation` on `w-full` wrappers).
  - Verified live on both `FlexiConnect` and portrait `T-Restaurant` screenshots: clicking `<Image>`, Header, or Bottom Drawer keeps the dialog open; clicking the dark backdrop (stage corner or empty space beside a portrait image) immediately calls `onClose()` and restores `document.body.style.overflow` to `''`.
- **Scroll-Lock Cleanup (`ProjectLightbox.tsx:67-77`)**:
  - Restores `previousOverflow` (`''`) and invokes `startScroll()` on close and unmount.
- **Contact Actions (`ContactSection.tsx:370-421`)**:
  - `Copy Email` triggers the localized toast (`"Đã sao chép thinhthai963@gmail.com vào bộ nhớ tạm"` in VI) and swaps button text to `Copied ✓` / `Đã sao chép ✓`.
  - `handlePrintResume` resolves `data.profile.resumeUrl?.trim()` via `getAssetPath` (`window.open(url, '_blank', 'noopener,noreferrer')`) when non-empty; when empty (`''`), invokes localized `showToast(...)` (`"Đang mở hộp thoại in / lưu CV PDF..."` / `"Opening print / save as PDF dialog..."`) before `window.print()`.

### 5. Motion & Texture Restraint (`PASS`)
- `ProjectLightbox.tsx` animates only `opacity` and `scale` (`220ms`–`250ms` cubic-bezier `[0.16, 1, 0.3, 1]`), wrapped in `MotionConfig reducedMotion="user"` (`components/motion/MotionConfigProvider.tsx:7`).
- `ContactSection.tsx` gates its Canvas 2D starfield on `IntersectionObserver` (`threshold: 0.05`) and `prefersReducedMotion`, with cleanup of `rafId`, observers, and timers on unmount.

---

#### Non-Blocking Observations (No Remediation Required for Gate Pass)
1. **Tablet `640px`–`768px` side Prev/Next overlap on wide images (`ProjectLightbox.tsx:280`)**: Because `SPEC.md:137-139` specifies `p-4 sm:p-8` on the stage with `sm:left-4` / `sm:right-4` `48x48px` buttons, at `768x1024` the outer `23px` edges of wide `FlexiConnect` screenshots intersect the floating `bg-black/60` Prev/Next buttons (`prevOverlapsImg: true`, `nextOverlapsImg: true`; zero overlap on `<640px`, `1440px`, or portrait `T-Restaurant` at `768px`). Expanding stage padding to `sm:px-20` would clear the side buttons completely at `640px`–`820px` if desired later.
2. **Landscape horizontal safe-area (`ProjectLightbox.tsx:248, 338`)**: `sm:px-6` overrides `pl-[max(1rem,env(safe-area-inset-left))]` / `pr-[max(1rem,env(safe-area-inset-right))]` at `>=640px` (notched phones in landscape). Using `sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))]` would preserve side insets at `>=640px`.
3. **Synchronous `window.print()` toast timing (`ContactSection.tsx:413-420`)**: `showToast(...)` is called right before `window.print()` per `SPEC.md:199-206`. Because `window.print()` is synchronous, the React toast DOM commits after `window.print()` returns (and `.fixed` overlays are hidden in `@media print` via `app/globals.css:180`).

---

#### 💎 Approved Distinct Elements
- **Tight Hit-Target Backdrop Isolation (`ProjectLightbox.tsx:238-337`)**: Placing `stopPropagation()` directly on `<Image>` (`w-auto h-auto ... object-contain`) rather than `w-full` flex wrappers makes dark negative space around portrait smartphone mockups reliably dismissible on first tap/click while protecting the image and controls.
- **Zero-Rerender Swipe + `didSwipeRef` Guard (`ProjectLightbox.tsx:39-41, 170-222`)**: Ref-backed pointer tracking with `touchAction: 'pan-y'` and a `350ms` fallback reset cleanly separates horizontal slide navigation from backdrop dismissal.
- **Balanced 2x2 Vietnamese Mobile Action Dock (`ContactSection.tsx:481-568`)**: Full-width `MagneticButton` primary CTAs paired with a `grid-cols-2` `44px`-tall social grid and `text-[13px] sm:text-sm` keep `"Số điện thoại"` crisp and single-line even at `360px` width while preserving the inline desktop dock at `768px` and `1440px`.
