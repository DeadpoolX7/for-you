/**
 * ui.js — Romantic UI utilities
 * Floating hearts, sparkles, toasts, and page transitions.
 */

/* ── Floating Hearts ── */
export function spawnFloatingHearts(container, count = 15) {
  const hearts = ['♥', '♡', '❤', '❥', '💕'];
  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.classList.add('floating-heart');
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    heart.style.left = Math.random() * 100 + '%';
    heart.style.fontSize = (Math.random() * 24 + 12) + 'px';
    heart.style.animationDuration = (Math.random() * 8 + 6) + 's';
    heart.style.animationDelay = (Math.random() * 10) + 's';
    heart.style.opacity = Math.random() * 0.3 + 0.05;
    container.appendChild(heart);
  }
}

/* ── Sparkle Burst ── */
export function sparkleAt(x, y, count = 12) {
  for (let i = 0; i < count; i++) {
    const s = document.createElement('div');
    s.classList.add('sparkle');
    const angle = (Math.PI * 2 * i) / count;
    const dist = Math.random() * 60 + 20;
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    s.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    s.style.animation = `sparkleExplode 0.8s ease-out forwards`;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  }

  // inject keyframe once
  if (!document.getElementById('sparkle-explode-style')) {
    const style = document.createElement('style');
    style.id = 'sparkle-explode-style';
    style.textContent = `
      @keyframes sparkleExplode {
        0% { transform: translate(0, 0) scale(1); opacity: 1; }
        100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }
}

/* ── Toast Notifications ── */
export function showToast(message, duration = 3000) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.classList.add('toast');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ── Heart SVG ── */
export function heartSVG(size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
             2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09
             C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5
             c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
  </svg>`;
}

/* ── Copy to Clipboard ── */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('✨ Link copied with love ✨');
    return true;
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('✨ Link copied with love ✨');
    return true;
  }
}

/* ── Format relative time ── */
export function formatTimeLeft(expiresAt) {
  const diff = expiresAt - Date.now();
  if (diff <= 0) return 'expired';
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${mins}m remaining`;
  return `${mins}m remaining`;
}
