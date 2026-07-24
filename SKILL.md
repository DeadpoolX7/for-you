---
name: for-you
description: Build the full for you encrypted self-destructing love letter webapp on Cloudflare. Trigger on requests for romantic letter sharing app, burn-after-reading love messages, elegant encrypted letter via link, or "vibe code a beautiful love letter webapp". Use pnpm. Focus on gorgeous UI, smooth animations, true love romantic experience with envelope reveals, floating hearts, parchment effects.
---

# for you — Romantic Encrypted Letter Webapp Skill

Use this skill to build, enhance, or maintain **for you**: a beautiful, emotional, end-to-end encrypted self-destructing love letter webapp running 100% on Cloudflare Pages + KV (optionally R2).

## Core Principles

- **Romantic Experience First**: Every interaction should feel like opening a real love letter — magical, intimate, elegant.
- **Performance & Simplicity**: Vanilla HTML + JS + Tailwind preferred. Minimal bundle. Instant load.
- **Security**: Client-side AES-GCM encryption. Server never sees plaintext. Burn on read + TTL.
- **Package Manager**: Always use **pnpm**.
- **Cloudflare Stack**: Pages for frontend + Functions, KV for storage.

## Project Structure (Recommended)

```
for-you/
├── package.json
├── pnpm-lock.yaml
├── tailwind.config.js
├── wrangler.toml
├── public/
│   ├── index.html          # Landing + Create
│   ├── letter/[id].html    # View page (or SPA route)
│   └── assets/ (images, fonts)
├── src/
│   ├── js/
│   │   ├── crypto.js
│   │   ├── ui.js
│   │   └── main.js
│   └── css/
├── functions/
│   └── api/
│       ├── create.js
│       └── letter/[id].js
└── dist/ (build output)
```

## UI/Animation Requirements (Must-Have Romantic Vibe)

- Soft dark romantic color palette (`#1a0f1f`, rose pinks, golds, deep burgundy).
- Elegant fonts: `Dancing Script`, `Playfair Display`, `Cinzel` for headings.
- **Envelope opening animation** on view (CSS 3D transform + flap).
- Floating animated hearts (different sizes, opacity, gentle float + fade).
- Parchment paper texture with subtle ink effects + shadows.
- Smooth reveal transitions, particle effects (hearts, sparkles).
- Countdown timer with emotional fading.
- Responsive — works beautifully on mobile (most love letters opened there).
- Background music toggle (optional soft piano).

## Tech Implementation Guidelines

1. **Frontend**
   - Use Tailwind CSS (via PostCSS or CDN for simplicity).
   - Pure Web Crypto API for encryption/decryption.
   - Store decryption key in URL fragment (`#key=...`) — never in query params.
   - Alpine.js optional for reactivity.

2. **Backend (Pages Functions)**
   - POST `/api/create` → stores ciphertext + metadata in KV with TTL.
   - GET `/api/letter/:id` → returns ciphertext then deletes entry (burn).
   - Support expiry options: 1h, 24h.

3. **pnpm Commands**
   ```bash
   pnpm install
   pnpm run dev      # wrangler pages dev
   ```

## Step-by-Step Build Flow

When user asks to build or improve:

- Initialize with `pnpm create cloudflare@latest` if starting fresh.
- Set up Tailwind + romantic custom CSS.
- Implement crypto utilities first.
- Build create flow → animated view flow.
- Add KV binding in `wrangler.toml`.
- Test end-to-end encryption + self-destruct.
- Polish animations and mobile experience.

## Key Files to Generate / Reference

- Always generate beautiful, commented code.
- Provide full `index.html`, `crypto.js`, Tailwind config, `wrangler.toml`.
- Include sample romantic CSS animations.

**Prioritize emotional impact** — the app should make people smile and feel loved when they open it. 

Use this skill whenever building romantic digital experiences, secret love messages, or elegant Cloudflare static apps.