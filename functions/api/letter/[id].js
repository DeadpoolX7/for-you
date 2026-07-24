/**
 * GET /api/letter/:id
 * Returns the encrypted ciphertext, then DELETES the entry (burn after reading).
 * Returns 404 if already burned or expired.
 */
export async function onRequestGet(context) {
  const { env, params } = context;
  const id = params.id;

  if (!id) {
    return jsonResponse({ error: 'Missing letter ID' }, 400);
  }

  try {
    // Fetch ciphertext + metadata
    const { value: ciphertext, metadata } = await env.FOR_YOU_KV.getWithMetadata(id);

    if (!ciphertext) {
      return jsonResponse({ error: 'Letter not found — it may have already been read or expired' }, 404);
    }

    // Burn after reading — delete immediately
    await env.FOR_YOU_KV.delete(id);

    return jsonResponse({
      ciphertext,
      expiresAt: metadata?.expiresAt || null,
      burned: true,
    });

  } catch (err) {
    console.error('Fetch letter error:', err);
    return jsonResponse({ error: 'Failed to retrieve letter' }, 500);
  }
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
