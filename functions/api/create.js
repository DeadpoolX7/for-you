/**
 * POST /api/create
 * Stores encrypted letter ciphertext in KV with TTL.
 * Returns { id } to construct the share link.
 */
export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const { ciphertext, ttl } = await request.json();

    if (!ciphertext || typeof ciphertext !== 'string') {
      return jsonResponse({ error: 'Missing ciphertext' }, 400);
    }

    // Validate TTL (1 hour or 24 hours)
    const ttlSeconds = ttl === 3600 ? 3600 : 86400;

    // Generate unique ID
    const id = generateId();

    // Store in KV with TTL
    const metadata = {
      createdAt: Date.now(),
      expiresAt: Date.now() + ttlSeconds * 1000,
      burned: false,
    };

    await env.FOR_YOU_KV.put(id, ciphertext, {
      expirationTtl: ttlSeconds,
      metadata,
    });

    return jsonResponse({ id, expiresAt: metadata.expiresAt });

  } catch (err) {
    console.error('Create error:', err);
    return jsonResponse({ error: 'Failed to create letter' }, 500);
  }
}

function generateId() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, b => chars[b % chars.length]).join('');
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
