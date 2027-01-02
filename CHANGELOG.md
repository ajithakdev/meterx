# Changelog

All notable changes to MeterX are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/), with the year as the major number so store versions keep increasing.

## [Unreleased]

### Added
- Support links: "Support on Ko-fi" in the site footer and the extension's options page (plain links, nothing new loads), and a Support section in the README with Ko-fi and a UPI QR code
- Website: a "Test my speed" button in the home hero that runs the in-page check, a GitHub link in the header, and a line by the install buttons saying which browsers have a listing today

### Changed
- Website: the in-page test is the first action in both home sections; the Get page offers it to browsers without a listing, and phones are no longer offered an extension they cannot install
- Website: the Contribute page links to the latest release and good first issues instead of showing star, fork and issue counts
- Website: footer links are taller on phones, and the sample popup keeps its "sample test" caption there
- Settings: the online status dot pulses (still under reduced motion)
- Upload streams resize each body from how long the last one took, aiming at about 1 s per request, so a test makes far fewer server requests and the free quota covers several times more tests
- Development tools updated: ESLint 10, @eslint/css 2, Vitest 5, esbuild 0.28, @types/chrome 0.3 and others. TypeScript stays on 5.x until typescript-eslint supports TypeScript 7 (#101)

### Fixed
- Website: the speed in the home heading was cut off after a test on narrow screens, and the header and hero no longer overflow at 320 px
- Tests run from a private or incognito window are no longer saved to history; the result still shows (#97)
- Chrome and Edge uploads stalled on some networks (seen on Jio): Chrome used HTTP/3 to the test server, and uploads over it hung until the test gave up. The default test server is now `meterx-api.ajithakdev.com`, served without HTTP/3. The extension asks for access to the new address once; the old `workers.dev` address keeps working for older versions
- Upload read about half of the real speed in Chrome on fast lines (BSNL 60/60: 14 to 29 Mbps against curl's 55 to 66), because Chrome sends uploads over HTTP/2 slowly. Uploads now go to the worker's `workers.dev` address over HTTP/3 and read 53 to 66 Mbps on the same line. If an upload request there fails, or a stream's first upload stays open over 3 s as on Jio, the upload phase starts again on `meterx-api.ajithakdev.com` (#104)
- Upload read far too low, or failed with "No data reached the server", on lines with a much slower upload than download (for example Jio 5G: 124 Mbps down, about 4 up). The first upload body was sized from the download speed and could not finish in time; every stream now starts at 256 KB and grows from what it measures (#60)
- The worker serves `/ping` as a static asset, which Cloudflare does not count against the free plan's 100,000 requests a day. About 35 of a test's 150 requests are pings, so the same quota now covers about 30% more tests, with no extension update. An A/B test on 2026-11-21 showed the same ping times. Downloads stay on the Worker: as static assets, each request waited about 180 ms longer for its first byte
- A custom server URL typed with a trailing slash (`https://host/`) failed every test with 404s; Settings now tidies it before testing and saving (#68)

## [2027.0.2] - 2026-10-31

### Changed
- Worker uses far less CPU per request, to stay inside the Cloudflare free plan's 10 ms limit: downloads stream in 4 MiB chunks instead of 64 KB, and uploads with a declared length are read in one native call. Measured on preview versions on 2026-10-27: median CPU 16.1 ms to 5.6 ms, 90th percentile 20.4 ms to 7.2 ms
- CI lints and type-checks the worker, `@meterx/shared` and `@meterx/reports` too (#86)

### Added
- `npm run package` also fills `release/upload/<store>/` with each store's zip and the image sizes it needs (Opera's 800x500 screenshots, 64px icon and 300x188 tile included); `docs/STORE-CHECKLIST.md` now walks through Edge, Opera and Firefox step by step

## [2027.0.1] - 2026-10-27

### Fixed
- Updated the PDF export's libraries (DOMPurify 3.4.17, fflate 0.8.3) and the self-host server's Express dependencies (body-parser 2.4.0 and others) to versions without known security advisories

### Added
- Appearance setting: Match system, Light or Dark. Firefox gives extension pages the system's light or dark setting rather than Firefox's own theme, so the popup and sidebar could disagree with the browser; now you can pick
- `docs/STORE-CHECKLIST.md`: what to check before each store upload, built from the Firefox, Edge, Opera and Chrome store policies
- `SECURITY.md` with what MeterX trusts and how to report privately, issue forms for bugs and features, and `npm run check:docs`, which checks the docs' sections, links, spelling and headings as part of `npm test`

### Changed
- README rewritten around install, privacy and data, how a test works and a FAQ, with dark-mode images and live store user, download and star counts; CONTRIBUTING covers loading the extension in Firefox and the pull request rules

## [2027.0.0] - 2026-10-27

### Added
- The PDF report has a faint MeterX watermark, and every page shows a Report ID: a fingerprint of the results, so an edited copy no longer matches a fresh export of the same tests
- Running a test from the side panel shows it live: the summary card switches to the current download, upload, ping and elapsed time, the heading names the phase, and a progress line runs under the header
- New logo: a dial with download and upload arrows crossing into an X, on the toolbar icon, in the app, the PDF and the site. Store images, social cards and icons are generated by `brand/build.mjs`
- Product site in `apps/site` for meterx.ajithakdev.com: home page with an in-page quick test, about, privacy policy (#92), share viewer (#74) and a `/get` link that opens the right store
- The worker answers the site's origin so its quick test can run
- `npm run package` builds one upload for Chrome, Edge and Opera, one for Firefox, and a source archive
- The site is now several pages (Home, How it works, Features, Questions, About) and runs the extension's own popup, side panel and settings with sample data; the home page plays a test as you scroll
- Get MeterX page: every store on the MeterX dial with the needle pointing at the visitor's browser, live and upcoming stores (Chrome Web Store with Brave, Vivaldi and Arc, Firefox for Android, Safari) with their logos. `/get/?go` still jumps straight to the right store
- Questions show the open answer in a panel beside the list on wide screens; How it works compares ping under load on a grade C line and a grade A line
- Contribute page with live repo stats, issues for newcomers and contributors from GitHub, plus a four step setup
- `npm run dev:site` serves the site on port 8788 and `npm run dev:ext` builds the extension and runs the worker on port 8787, for local testing
- Site SEO: every page has Open Graph URL, site name and a large link card, the home page names the site in structured data, and Get MeterX is in the sitemap and open to search engines

### Changed
- Extension source split into `background/`, `lib/` and `pages/`; API constants, version and share links now live in `@meterx/shared`
- New look for the popup, side panel and settings page: one design system (`styles/app.css`), Geist font, light and dark themes
- Self-host server streams test files from memory instead of writing them to disk, and drains uploads without buffering them
- Extension build clears `dist/` first, so deleted files no longer ship in the zip
- PDF report redesigned to match the app: light page, vector text you can select and search, download trend chart, plan comparison and a results table that continues across pages. It is also much smaller, and html2canvas is gone
- CSV and JSON exports redesigned: column names carry units, local time sits next to UTC, numbers are rounded, each row has its quality, and the JSON has a versioned `format` and a summary. Files are now named `meterx-results-<date>`
- The side panel fits the window: the summary, chart and plan stay in view and only the results list scrolls, with its column names pinned. "Show all" is gone because every result is in the list
- One version for everything, read from the root `package.json` and stamped into the manifest at build time (#89)
- Export file names use the browser's own date; every time shown in the extension follows the browser's locale and time zone
- Extension name is now "MeterX by ajithakdev", and empty values show a plain hyphen
- Repository renamed to `ajithakdev/meterx` and split into `apps/`, `services/` and `packages/`; the PDF, CSV and JSON builders became `@meterx/reports`

### Fixed
- Site: demo frames never scroll at any browser zoom, the side panel demo scales to fit the window height, there is no blank band after the pinned hero, and phones get an un-pinned hero, a menu button and full-height panel demos
- Empty figures show a short muted bar with the unit hidden, instead of a stray hyphen next to "Mbps"
- The side panel no longer scrolls when an ISP plan is set: plan rows show the percentage on one line, the status moved into the Results header, and the chart shrinks on shorter panels
- Rows no longer show above the pinned column names while the results list scrolls
- Down, Up and Ping columns in the side panel results have even spacing
- Same-day charts label the axis with times instead of repeating the date, in the browser's own 12 or 24 hour format
- Exporting a PDF no longer restyles the popup while the report renders, and the report no longer ends with a blank page
- Popup fits Chrome's 600px height limit with no scrollbar; upload, ping and loss figures no longer spill into the next cell, and "Good enough for" labels are no longer cut off
- Side panel averages switch to a 2×2 grid on narrow panels instead of overlapping, and the panel never scrolls sideways at 320px
- CHANGELOG moved to Keep a Changelog format and past releases tagged as `v2026.0.0`, `v2026.1.0` and `v2026.2.0` (#91)

### Removed
- html2canvas, jsdom and unused constants in the extension and site
- IDE project files from the repository
- `privacy-policy.md` now only points to the policy on the site, so older store links still reach it

## [2026.2.0] - 2026-04-23

Released on GitHub only. It never went to a store; stores stay on 2026.3.20.1 until 2027.0.0.

### Added
- Multi-stream measurement: 4 parallel download and 3 upload streams over a fixed window, with ramp-up and tail trimmed
- Loaded-latency pings during download and a bufferbloat grade (A to F)
- DNS lookup time from the Resource Timing API, and IPv4 or IPv6 detection through a new `/ip` endpoint
- Side panel dashboard with a trend chart, ISP comparison and history
- Scheduled background tests (30 minutes, 2 hours or daily) with an optional notification when quality drops to Poor
- ISP plan comparison against advertised download and upload speeds
- Share links, JSON and CSV export, a download sparkline in the popup, and plain-language tooltips
- `@meterx/shared` package for types and thresholds shared by the extension, worker and server

### Changed
- `popup.ts` split into focused modules (quality, history, format, exports, share, chart)
- Optional host permissions narrowed to `https://*/*` plus localhost addresses
- Server rate limits raised for the multi-stream burst (ping 240/min, transfers 120/min)

### Fixed
- Download time on the non-streaming fallback path was always about 1 second
- The test could hang on "Testing..." after the download finished
- Export menu, ISP inputs and options layout overflowing at high zoom

## [2026.1.0] - 2026-03-20

Shipped to Firefox Add-ons, Edge Add-ons and Opera as store version 2026.3.20.1 ("Edge Migration").

### Added
- Cloudflare Worker (`services/worker/`): serverless edge speed test server
  - Streaming download via ReadableStream (1/5/10/25 MB)
  - Upload endpoint (drains body, no storage)
  - Ping endpoint (HEAD/GET) for latency
  - Health endpoint with edge location from cf-ray header
  - CORS support for browser extensions
  - Deployed at 300+ edge locations globally, zero cold starts
- Use-case readiness labels: Calls, Streaming, Gaming, Uploads with color indicators
- PDF health report export (html2canvas + jsPDF)
  - Dark theme matching the extension UI
  - Quality assessment, trend analysis, anomaly detection
  - Use-case assessment with color-coded cards
  - Full test history table with pagination
  - Watermark, footer with version and license
- Settings page (`options.html`) for server configuration
  - Radio presets: Cloudflare Edge vs Custom Server
  - Auto-checks connection status with edge location display
  - Latency measurement to configured server
  - Runtime host permission request for custom URLs
- Configurable server URL via `chrome.storage.sync`
- Connection warm-up (HEAD /ping) before download and upload tests
- Streaming download with live speed updates during test
- Buffer drain delay between upload and ping (prevents bufferbloat)
- Close button (SVG icon, glass style) on popup and settings page
- Settings gear icon in popup header
- Heart icon next to author name in footer
- Animated number counting on hero speed display
- Progress step animation (DL -> UL -> Ping) with connecting line fills
- Last test result persisted and shown on popup reopen
- "Last test: Xm ago" timestamp display
- History quality dots (color-coded by test quality)

### Changed
- Default server: Render -> Cloudflare Worker edge network
- Download test size: 5 MB -> 10 MB for better TCP ramp-up accuracy
- History display: 20 -> 7 most recent (200 stored for 30-day reports)
- License: MIT -> AGPL-3.0
- Popup width reduced for cleaner toolbar integration
- Speed unit display: "MBPS" corrected to "Mbps"
- PDF export: jsPDF coordinate-based -> html2canvas + jsPDF image-based
- Privacy policy updated for Cloudflare Workers architecture

### Fixed
- Express trust proxy setting for Render rate-limit error
- Bufferbloat inflating ping/jitter measurements after upload test
- PDF table headers forced to uppercase via CSS text-transform
- Extension UI briefly shrinking during PDF generation
- Blank PDF pages when container used opacity:0

### Removed
- Render as default/primary server (kept as self-host option)
- jsPDF coordinate-based PDF generation (replaced with html2canvas approach)

## [2026.0.0] - 2026-03-19

First store release, store version 2026.3.19.1 ("Major Rewrite One").

### Added
- Monorepo structure with npm workspaces (`services/server`, `apps/extension`)
- TypeScript for both server and extension with esbuild bundling
- Compact UI with speed bars, quality badge, and glassmorphic dark theme
- Test history persisted to `chrome.storage.local` (last 200 results)
- Cancel button to abort tests mid-run
- Connection quality rating (Excellent / Good / Fair / Poor)
- Packet loss percentage reporting
- Segmented progress bar (Download -> Upload -> Ping)
- Offline detection with automatic UI updates
- Badge indicator showing last download speed on extension icon
- Server rate limiting (ping: 60/min, download/upload: 10/min)
- CORS restricted to known origins and browser extensions
- Input validation on all server endpoints
- Health check endpoint (`GET /health`)
- Variable download test sizes (1, 5, 10, 25 MB)
- Vitest + supertest server test suite (8 tests)
- GitHub Actions CI pipeline (lint, type-check, build, test)
- Content Security Policy in extension manifest
- Accessibility improvements (aria-live, aria-label, keyboard navigation)

### Changed
- Migrated from vanilla JavaScript to TypeScript
- Restructured from flat layout to npm workspace monorepo
- Reduced upload body limit from 200MB to 10MB

### Removed
- Duplicate extension files from server directory

## [0.2.0] - 2025-05-10

### Added

- Basic speed test extension with download, upload, ping, jitter
- Express.js server with test file generation
- Simple popup UI

[Unreleased]: https://github.com/ajithakdev/meterx/compare/v2027.0.2...HEAD
[2027.0.2]: https://github.com/ajithakdev/meterx/compare/v2027.0.1...v2027.0.2
[2027.0.1]: https://github.com/ajithakdev/meterx/compare/v2027.0.0...v2027.0.1
[2027.0.0]: https://github.com/ajithakdev/meterx/compare/v2026.2.0...v2027.0.0
[2026.2.0]: https://github.com/ajithakdev/meterx/compare/v2026.1.0...v2026.2.0
[2026.1.0]: https://github.com/ajithakdev/meterx/compare/v2026.0.0...v2026.1.0
[2026.0.0]: https://github.com/ajithakdev/meterx/compare/v0.2.0...v2026.0.0
[0.2.0]: https://github.com/ajithakdev/meterx/releases/tag/v0.2.0
