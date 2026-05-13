# TextPreview

Convert anything to anything, in your browser.

A privacy-first developer utility site built around a **Conversion Hub** — JSON ↔ YAML ↔ TOML ↔ XML ↔ CSV, JSON → TypeScript / Go / Rust / Python / Zod / Pydantic, cURL → fetch / Node / Python / Go / Rust, Base64 / URL / JWT / Hex, Unix ↔ ISO 8601, cron explainer, and more.

Every conversion runs locally in your browser. No upload, no signup, no tracking.

## Stack

- Next.js 14 (App Router, `output: 'export'` static site)
- TypeScript + TailwindCSS
- Monaco Editor (`@monaco-editor/react`)
- `quicktype-core` for code generation (TS/Go/Rust/Python/Zod/Kotlin/Swift)
- `curlconverter` for cURL → code
- `js-yaml`, `smol-toml`, `fast-xml-parser`, `papaparse` for format parsing
- `cronstrue`, `jwt-decode` for utilities
- PWA: manifest + service worker (offline-shell)

## Architecture

The whole site is generated from a single **Converter Registry** (`src/lib/converters/`).
Each converter declares its metadata (id, title, SEO description, examples, options) and a
`convert(input, opts)` function. Routes are static-generated from the registry:

- `/` — landing page with category cards + Cmd-K search
- `/[slug]` — every converter (e.g. `/json-to-yaml`, `/json-to-typescript`)
- `/c/[category]` — category index pages
- `/privacy`, `/about`, `/settings`

Adding a new converter ≈ 30–60 lines and produces a new SEO-indexed page automatically.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build  # produces ./out/ — deploy to any static host
```
