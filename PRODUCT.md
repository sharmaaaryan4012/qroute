# Product

<!-- impeccable:product-schema 1 -->

> Written 2026-12-09 for the QRoute site redesign. Aaryan answers through the project thread, not a live interview, so facts marked (inferred) come from the repo, the write-up and the brief, not from him. Questions sent to him on 2026-12-09 are listed under Open decisions.

## Platform

web

## Users

- **Everyday visitors** (recruiters, hiring managers, classmates arriving from saaryan.com): want to see what QRoute does in a few seconds and play with it without knowing quantum computing. (inferred)
- **Technical readers** (quantum and compiler engineers, interviewers): switch routers, paste their own OpenQASM, read the native output and check the numbers against the README. (inferred)

## Product Purpose

QRoute compiles one OpenQASM 2.0 circuit onto three 16-qubit hardware models side by side (superconducting with native CX, trapped-ion with native RZZ, neutral-atom with native CZ) and shows what each costs: SWAPs inserted, native gate counts, depth, runtime and estimated success probability (ESP). Success is a visitor picking a circuit, flipping between greedy and lookahead routing, and seeing which hardware wins and why.

## Positioning

Every compiler pass (IR, routing, native decomposition, peephole optimization, noise scheduling) is written from scratch in Python, NetworkX and NumPy, with no qiskit.transpile() or Qiskit transpiler pass. Qiskit is used only to read and write OpenQASM and to verify equivalence in tests. The router's per-link SWAP trace is what the workbench draws.

## Operating Context

- Frontend: Next.js 16 (App Router), React 19, Tailwind 4, in `frontend/`, on Vercel at qroute.saaryan.com.
- Backend: FastAPI in `backend/`, on Render's free tier. It sleeps after 15 minutes without visitors, so the frontend shows a warm-up screen (`useBackendWarmup`) and pings to keep it awake. Requests can take up to a minute on a cold start.
- Single route `/` (the workbench) plus 404, robots, sitemap, llms.txt, llms-full.txt.
- Facts source: ~/Desktop/Projects/project-docs/QRoute.md. The README benchmark table matches it.

## Capabilities and Constraints

- Presets in the UI: 5q QFT, 10q GHZ, 6q QAOA, 4q Grover. The backend serves 12 benchmarks in all.
- Routers: greedy and lookahead (bidirectional SABRE). With lookahead, the UI also fetches greedy to show the SWAP reduction.
- Custom OpenQASM 2.0 input, up to 16 qubits; native OpenQASM output per hardware, with copy.
- Per-link SWAP counts drawn on each coupling map, with hover or tap to inspect a link.
- Open decisions (asked 2026-12-09): palette; a one-line plain intro plus a color key; whether to quote the headline results on the site; how to label the live compile time (the Render server reports hundreds of ms, the write-up quotes 30 to 65 ms locally); whether to surface the other 8 backend circuits.

## Brand Commitments

Binding rules from Aaryan's project instructions (never use unless he asks):

- Visuals: harsh gradients, pure #FFFFFF backgrounds, rainbow coloring, purple and black schemes, neon, basic pastels ("candy floss"), drop shadows, glassmorphism or backdrop blur, soft over-rounded corners, radial orbs, dot grids, colored left stripes on cards or callouts.
- Icons, type, motion: Lucide icons, emojis, sparkle icons, Inter, Geist or Space Grotesk, animated arrows, gratuitous hover animations.
- Layout: three feature cards in a row, bento grids, decorative terminal windows, checkmark bullet lists, three pricing tiers, fake testimonials.
- Copy: no em dashes, no "It's not X, it's Y" phrasing, no invented metrics or copy.
- Required: real product previews (not mockups), skeleton loaders for loading states, Terms of Service and Privacy Policy, discoverability files (llms.txt, sitemap, robots, canonical, OG/Twitter, JSON-LD), cross-link to saaryan.com.
- From the SkyRipple round (2026-12-09): light, sober and trustworthy, a white or cream base with a few accents used sparingly; no dark mode by default; never red on primary buttons (reads as danger); controls must clearly look clickable with an obvious selected state; consistent labels and status patterns across states; a proper logo, not his photo.

## Evidence on Hand

- The live workbench itself (screenshots captured with Playwright), `frontend/src/app/opengraph-image.png`, `examples/demo/*.qasm`.
- Numbers with a source (write-up and README): lookahead cuts SWAPs 59% to 78% versus greedy on sc_16 across QFT-5, GHZ-10, QAOA-6 and Grover-4; na_16 QFT-5 7 to 1 SWAPs; 49 of 49 pytest checks pass, including unitary equivalence on all three modalities.
- No users, testimonials or press; none may be invented.

## Product Principles

1. The workbench is the page: a visitor is compiling within one click.
2. Plain words first, engineering detail one step away.
3. One fact, one source: numbers match the write-up, the README and the portfolio.
4. The coupling maps are the spectacle; the chrome stays quiet.
