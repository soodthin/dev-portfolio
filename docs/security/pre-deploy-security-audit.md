# Pre-Deploy Security Audit — `dev-portfolio`

**Date:** 2026-12-03  
**Scope:** Pre-deploy static security review (`app/`, `components/`, `data/`, `lib/`, `public/`, `next.config.ts`, `package.json`, `package-lock.json`)  
**Overall Posture:** **MEDIUM** *(Application source code: **PASS**; Dependency audit: **HIGH/CRITICAL advisories present**, mitigated in production by `output: "export"` static hosting)*

---

## Executive Summary

| Audit Area | Status | Findings |
| :--- | :---: | :--- |
| 1. External Links (`target="_blank"`, `window.open`) | **PASS** | 7 static `<a target="_blank">` + 1 dynamic `<a>` + 1 `window.open` all enforce `noopener` and `noreferrer`. |
| 2. Static Export & XSS Safety | **PASS** | `Person` JSON-LD escapes `<` as `\u003c`; `sameAs` filters `https://`; `output: "export"` and `basePath` are configured cleanly with `getAssetPath`. |
| 3. Secrets & Debug Logs | **PASS** | 0 hardcoded secrets/tokens/keys and 0 `console.log`/`console.debug` calls across 60 scanned files. |
| 4. Dependencies (`npm audit --json`) | **WARN** | 11 vulnerable packages (2 critical, 2 high, 7 moderate), led by `next@16.3.7` (fix: `16.5.0`). Static export eliminates Next.js server-runtime exposure in production. |

---

## 1. External Links (`target="_blank"` & `window.open`) — PASS

All external new-tab navigations across `app/`, `components/`, `data/`, and `lib/` properly prevent reverse tabnabbing (`noopener`) and referrer leakage (`noreferrer`):

- `components/sections/FlexiConnectShowcase.tsx:205` — `<a ... target="_blank" rel="noopener noreferrer">`
- `components/sections/FlexiConnectShowcase.tsx:222` — `<a ... target="_blank" rel="noopener noreferrer">`
- `components/sections/SelectedWorksSection.tsx:398` — `<a ... target="_blank" rel="noopener noreferrer">`
- `components/sections/SelectedWorksSection.tsx:420` — `<a ... target="_blank" rel="noopener noreferrer">`
- `components/sections/SelectedWorksSection.tsx:752` — `<a ... target="_blank" rel="noopener noreferrer">`
- `components/sections/SelectedWorksSection.tsx:774` — `<a ... target="_blank" rel="noopener noreferrer">`
- `components/sections/WorkHistorySection.tsx:223` — `<a ... target="_blank" rel="noopener noreferrer">`
- `components/sections/ContactSection.tsx:541-547` — Conditionally sets `target={isExternal ? '_blank' : undefined}` and `rel={isExternal ? 'noopener noreferrer' : undefined}` where `isExternal = soc.url.startsWith('http')`.
- `components/sections/ContactSection.tsx:408` — `window.open(url, '_blank', 'noopener,noreferrer')`

---

## 2. Static Export & XSS Safety — PASS

- **JSON-LD Injection Protection (`app/layout.tsx:94-107, 121-126`):**
  - `personJsonLd` is constructed from static `portfolioDataEn` fields, with `sameAs` explicitly filtered to `social.url.startsWith('https://')` (`app/layout.tsx:104-106`).
  - `dangerouslySetInnerHTML` serializes with `JSON.stringify(personJsonLd).replace(/</g, '\\u003c')` (`app/layout.tsx:124`), preventing `</script>` breakout.
  - No other `dangerouslySetInnerHTML`, `.innerHTML`, `eval()`, `new Function()`, or `document.write()` sinks exist in the codebase.
- **URL Scheme Handling (`components/sections/ContactSection.tsx:64-79`, `data/portfolio-data.ts:538, 543, 867, 872`):**
  - Only static `https://`, `mailto:`, and `tel:` URLs are present in `data/portfolio-data.ts`.
  - `handlePrintResume` (`components/sections/ContactSection.tsx:403-411`) passes `data.profile.resumeUrl` through `getAssetPath`.
- **Static Export & `basePath` (`next.config.ts:3-18`, `lib/asset.ts:1-24`):**
  - `output: "export"`, `basePath: isProd ? "/dev-portfolio" : ""`, `assetPrefix: isProd ? "/dev-portfolio" : ""`, `images: { unoptimized: true }`, and `trailingSlash: true` are consistently configured for GitHub Pages static deployment.
  - `getAssetPath` (`lib/asset.ts:9-24`) preserves `http://`, `https://`, `data:`, `blob:` URLs and avoids double-prefixing `basePath`.

---

## 3. Secrets & Debug Logs — PASS

A scan of 60 files across `app/`, `components/`, `data/`, `lib/`, and `public/` found:
- **Hardcoded Secrets / API Keys / Tokens:** 0 matches.
- **Console Debug Statements (`console.log`, `console.debug`, `console.warn`, `console.error`):** 0 matches.

---

## 4. Dependency Audit (`npm audit --json`) — WARN (11 Advisories)

Running `npm audit --json` against `package.json` and `package-lock.json` (445 total dependencies: 26 prod, 382 dev, 88 optional) reported **11 vulnerable packages** (**2 critical, 2 high, 7 moderate**):

| Package | Severity | Direct? | Installed / Range | Fix Available | Key Advisories & Production Impact |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `next` | **Critical** | Yes (`package.json:15`) | `16.3.7` (`16.0.0 - 16.4.4`) | `next@16.5.0` (non-major) | 16 advisories, including RCE in Image Optimization SVG (`GHSA-2464-fhr4-w9xw`), RCE in `use cache` (`GHSA-673q-mjm6-r5xr`), Image Optimization SSRF (`GHSA-cjq9-62q9-8jv4`), Server Actions DoS (`GHSA-p3m5-59mp-jv5r`), cache poisoning/disclosure, and dev-server MCP info disclosure (`GHSA-39w2-rjm5-chcv`). **Production risk is mitigated** by `output: "export"` + `images: { unoptimized: true }` (no Node/Edge runtime deployed), though `GHSA-39w2-rjm5-chcv` applies during local `next dev`. |
| `cross-spawn` | **Critical** | No (transitive) | `7.0.0 - 7.0.6` | Yes | `GHSA-ghv9-86vm-4v8m`: Command injection on Windows when spawning batch files (dev/build tooling). |
| `source-map-js` | **High** | No (transitive) | `1.0.0 - 1.2.1` | Yes | `GHSA-68fv-2mgg-jv7q`: Event-loop DoS via indexed source-map section offsets (build/dev tooling). |
| `zod` | **High** | No (transitive) | `<4.6.6` | Yes | `GHSA-mrhx-c7xc-m3w5`: Memory exhaustion on oversized constrained collections (dev/build tooling). |
| `minimatch` | **Moderate** | No (transitive) | `7.0.0 - 11.0.7` | Yes | `GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4` (ReDoS / escape mismatch in dev/lint tooling). |
| `typescript-eslint` & `@typescript-eslint/*` (5 pkgs) | **Moderate** | No (transitive) | `<=8.72.2` | Yes | Transitive via `minimatch` (linting only). |

### Remediation Snippet (For Next Maintenance / Pre-Release Pass)

No application source code edits are required. To clear the `next` and transitive advisories when ready to update dependencies:

```bash
# Upgrade Next.js to 16.5.0+ (non-semver-major) and refresh lockfile
npm install next@16.5.0 eslint-config-next@16.5.0
npm audit fix
```
