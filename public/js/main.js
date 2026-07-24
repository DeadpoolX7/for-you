/**
 * main.js — for you 💌
 * Orchestrates the create and view flows.
 */
import { generateKey, encrypt, decrypt } from './crypto.js';
import { spawnFloatingHearts, sparkleAt, showToast, copyToClipboard, formatTimeLeft, heartSVG } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  // Spawn background hearts
  const heartsContainer = document.getElementById('hearts-bg');
  if (heartsContainer) spawnFloatingHearts(heartsContainer, 20);

  // Detect page mode
  const path = window.location.pathname;
  const hash = window.location.hash;

  if (path === '/letter' || path.startsWith('/letter/') || path.startsWith('/letter.html') || path.startsWith('/letter?')) {
    initViewMode();
  } else {
    initCreateMode();
  }
});

/* ═══════════════════════════════════════════════
   CREATE MODE
   ═══════════════════════════════════════════════ */
function initCreateMode() {
  const form = document.getElementById('create-form');
  const letterInput = document.getElementById('letter-content');
  const senderInput = document.getElementById('sender-name');
  const expirySelect = document.getElementById('expiry-select');
  const submitBtn = document.getElementById('send-letter-btn');
  const createSection = document.getElementById('create-section');
  const successSection = document.getElementById('success-section');
  const shareLinkEl = document.getElementById('share-link');
  const copyBtn = document.getElementById('copy-link-btn');
  const charCount = document.getElementById('char-count');

  if (!form) return;

  // Character counter
  if (letterInput && charCount) {
    letterInput.addEventListener('input', () => {
      const len = letterInput.value.length;
      charCount.textContent = `${len} / 5000`;
      if (len > 4500) charCount.style.color = '#e8607c';
      else charCount.style.color = 'rgba(245, 198, 208, 0.4)';
    });
  }

  // Sparkle on focus
  if (letterInput) {
    letterInput.addEventListener('focus', (e) => {
      const rect = e.target.getBoundingClientRect();
      sparkleAt(rect.left + rect.width / 2, rect.top, 8);
    });
  }

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const content = letterInput.value.trim();
    const sender = senderInput?.value.trim() || 'Someone who loves you';
    const expiry = expirySelect?.value || '24h';

    if (!content) {
      showToast('💔 Write something from your heart...');
      letterInput.focus();
      return;
    }

    if (content.length > 5000) {
      showToast('💔 Your letter is too long (max 5000 chars)');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="love-spinner"></span>`;

    try {
      // Generate key & encrypt
      const key = await generateKey();
      const payload = JSON.stringify({ content, sender });
      const ciphertext = await encrypt(payload, key);

      // Send to server
      const ttlSeconds = expiry === '1h' ? 3600 : 86400;
      const res = await fetch('/api/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ciphertext, ttl: ttlSeconds }),
      });

      if (!res.ok) throw new Error('Failed to create letter');

      const { id } = await res.json();
      const shareUrl = `${window.location.origin}/letter.html?id=${id}#key=${key}`;

      // Show success
      createSection.style.display = 'none';
      successSection.style.display = 'block';
      successSection.classList.add('page-enter');
      shareLinkEl.textContent = shareUrl;
      shareLinkEl.dataset.link = shareUrl;

      // Sparkle celebration
      setTimeout(() => {
        sparkleAt(window.innerWidth / 2, window.innerHeight / 2, 20);
      }, 300);

      // Copy handlers
      const doCopy = async () => {
        await copyToClipboard(shareUrl);
        const btnText = document.getElementById('copy-btn-text');
        if (btnText) {
          btnText.textContent = '✓ Copied!';
          setTimeout(() => { btnText.textContent = 'Copy Link'; }, 2000);
        }
      };
      shareLinkEl.addEventListener('click', doCopy);
      copyBtn.addEventListener('click', doCopy);

    } catch (err) {
      console.error(err);
      showToast('💔 Something went wrong. Please try again.');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Seal & Send with Love';
    }
  });
}

/* ═══════════════════════════════════════════════
   VIEW MODE
   ═══════════════════════════════════════════════ */
function initViewMode() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const key = window.location.hash.replace('#key=', '');

  const envelopeEl = document.getElementById('envelope');
  const sealEl = document.getElementById('envelope-seal');
  const letterContentEl = document.getElementById('revealed-letter');
  const senderNameEl = document.getElementById('revealed-sender');
  const viewSection = document.getElementById('view-section');
  const revealSection = document.getElementById('reveal-section');
  const burnedSection = document.getElementById('burned-section');
  const loadingEl = document.getElementById('loading-view');
  const errorEl = document.getElementById('error-view');
  const countdownEl = document.getElementById('countdown-display');

  if (!id || !key) {
    if (loadingEl) loadingEl.style.display = 'none';
    if (errorEl) {
      errorEl.style.display = 'block';
      errorEl.querySelector('.error-message').textContent =
        'This link appears to be incomplete. The key or ID is missing.';
    }
    return;
  }

  let letterData = null;

  // Click seal to open envelope
  if (sealEl) {
    sealEl.addEventListener('click', async (e) => {
      sparkleAt(e.clientX, e.clientY, 15);

      if (loadingEl) loadingEl.style.display = 'none';
      if (envelopeEl) envelopeEl.style.display = 'block';

      // Fetch & decrypt
      try {
        const res = await fetch(`/api/letter/${id}`);
        if (res.status === 404) {
          // Already burned
          showBurned();
          return;
        }
        if (!res.ok) throw new Error('Failed to fetch letter');

        const { ciphertext, expiresAt } = await res.json();
        const decrypted = await decrypt(ciphertext, key);
        letterData = JSON.parse(decrypted);

        // Open envelope animation
        envelopeEl.classList.add('opened');

        // After envelope opens, show full letter
        setTimeout(() => {
          if (viewSection) viewSection.style.display = 'none';
          if (revealSection) {
            revealSection.style.display = 'block';
            revealSection.classList.add('page-enter');
          }
          if (letterContentEl) letterContentEl.textContent = letterData.content;
          if (senderNameEl) senderNameEl.textContent = `— ${letterData.sender}`;

          // Show burned notice — letter is already deleted from server
          if (countdownEl) {
            countdownEl.textContent = '🔥 This letter has been burned from the server — it exists only here, only now';
            countdownEl.style.color = 'rgba(232,96,124,0.5)';
          }
        }, 2000);

      } catch (err) {
        console.error(err);
        showToast('💔 Could not decrypt this letter');
      }
    });
  }

  // Initial state — show envelope
  if (loadingEl) loadingEl.style.display = 'none';
  if (viewSection) viewSection.style.display = 'block';

  function showBurned() {
    if (viewSection) viewSection.style.display = 'none';
    if (revealSection) revealSection.style.display = 'none';
    if (burnedSection) {
      burnedSection.style.display = 'block';
      burnedSection.classList.add('page-enter');
    }
  }
}
