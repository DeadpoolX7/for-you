# 💌 for you — Encrypted Self-Destructing Love Letter Webapp

> *"Some words are meant to be read only once, existing only in a fleeting moment between two hearts."*

**for you** is a privacy-first, zero-knowledge web application designed for creating, sharing, and reading self-destructing love letters. Built on **Cloudflare Pages**, **Workers KV**, and the native **Web Crypto API**, it guarantees true end-to-end encryption with zero server-side knowledge of letter contents.

---

## ✨ Features & Visual Highlights

- **🔒 Zero-Knowledge E2E Encryption**: Letters are encrypted directly in the sender's browser using AES-GCM (256-bit). The decryption key lives exclusively in the URL hash (`#key=...`) and is never sent to the server.
- **🔥 True Burn-on-Read Self-Destruction**: The instant a letter is fetched from Cloudflare KV, the ciphertext is permanently deleted from storage. Submitting or refreshing the link afterward returns a `404 Not Found`.
- **💌 Romantic Experience & 3D Animations**:
  - Interactive wax seal breaking animation.
  - Realistic 3D envelope fold/opening sequence.
  - Floating ambient hearts and interactive sparkle particle bursts.
  - Aged parchment paper styling with custom ink typography.
- **⚡ Zero Framework Overhead**: Pure native JavaScript, HTML5, and Tailwind CSS. Ultra-lightweight bundle for instant loading on mobile and desktop.
- **🌍 Serverless Architecture**: Powered by Cloudflare Pages Functions and Cloudflare KV for high scalability and zero cold starts.

---

## 🛠️ Architecture & Security Model

```mermaid
sequenceDiagram
    autonumber
    actor Sender
    participant ClientBrowser as Sender Browser
    participant Server as Cloudflare Pages + KV
    actor Receiver

    Note over Sender, ClientBrowser: 1. Letter Creation & Encryption
    Sender->>ClientBrowser: Enters letter text & sender name
    ClientBrowser->>ClientBrowser: Generates 256-bit AES-GCM key
    ClientBrowser->>ClientBrowser: Encrypts payload client-side
    ClientBrowser->>Server: POST /api/create (Ciphertext + TTL)
    Server-->>ClientBrowser: Returns unique Letter ID

    Note over ClientBrowser, Sender: 2. Link Assembly
    ClientBrowser->>Sender: URL: https://app.domain/letter?id=ID#key=KEY

    Note over Sender, Receiver: 3. Sharing via Private Channel
    Sender->>Receiver: Sends URL

    Note over Receiver, Server: 4. Retrieval & Burn
    Receiver->>Server: Opens link, clicks wax seal -> GET /api/letter/ID
    Server->>Server: Reads ciphertext from KV
    Server->>Server: DELETE entry from KV (Burn-on-Read)
    Server-->>Receiver: Returns Ciphertext
    Receiver->>Receiver: Extracts #key from URL fragment & decrypts letter
```

### Key Security Guarantees

| Security Feature | Implementation Details |
| :--- | :--- |
| **Encryption Algorithm** | AES-GCM 256-bit with random 96-bit initialization vectors (IV) via `crypto.subtle`. |
| **Zero-Knowledge Key Handling** | The decryption key is appended to the URL fragment hash (`#key=...`). Browsers **never** transmit URL fragments to HTTP servers, ensuring the plaintext key is completely invisible to Cloudflare, proxy logs, and network sniffers. |
| **Strict Burn-on-Read** | `GET /api/letter/:id` executes `env.FOR_YOU_KV.delete(id)` in the same request before returning the payload, preventing duplicate reads. |
| **Automatic TTL Expiry** | Unread letters are automatically purged by Cloudflare KV after 24 hours (or configured expiration time). |

---

## 📁 Project Structure

```
for-you/
├── package.json          # Dependencies & scripts
├── wrangler.toml         # Cloudflare Pages & KV binding configuration
├── public/               # Static frontend served by Cloudflare Pages
│   ├── index.html        # Letter creation interface & link generator
│   ├── letter.html       # Interactive envelope & letter viewing interface
│   └── js/
│       ├── crypto.js     # Web Crypto API wrapper (AES-GCM encrypt/decrypt)
│       ├── ui.js         # Particle bursts, float animations & toast notifications
│       └── main.js       # Core application routing & DOM handlers
└── functions/
    └── api/              # Cloudflare Pages Functions (Serverless API)
        ├── create.js     # POST /api/create — Stores encrypted payload in KV
        └── letter/
            └── [id].js   # GET /api/letter/:id — Atomic fetch & delete (Burn)
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [pnpm](https://pnpm.io/) package manager
- [Cloudflare Account](https://dash.cloudflare.com/) 

### 1. Installation

Clone the repository and install dependencies:

```bash
cd for-you
pnpm install
```

### 2. Local Development

Run the Cloudflare Pages development server locally using Wrangler:

```bash
pnpm run dev
```

This starts a local instance at `http://localhost:8788` with simulated Cloudflare KV storage.

### 3. Deploying to Cloudflare Pages

1. **Create a KV Namespace** in your Cloudflare Dashboard or via Wrangler CLI:

   ```bash
   npx wrangler kv namespace create FOR_YOU_KV
   ```

2. **Update `wrangler.toml`** with your generated KV Namespace ID:

   ```toml
   [[kv_namespaces]]
   binding = "FOR_YOU_KV"
   id = "your-kv-namespace-id-here"
   ```

3. **Deploy to Cloudflare**:

   ```bash
   pnpm run deploy
   ```

---

## 💡 Technical Highlights & Performance

- **Zero External Dependencies in Runtime**: Pure vanilla JavaScript utilizing native `TextEncoder`, `TextDecoder`, and `crypto.subtle`.

- **CSS-Driven Hardware Acceleration**: Envelope 3D fold transforms (`transform-style: preserve-3d`, `rotateX`), glow shaders, and particle emitters run entirely on GPU compositor threads for smooth 60fps animations.
- **Privacy by Design**: No user tracking, no databases storing PII, no IP logging.

---

