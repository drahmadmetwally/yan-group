// Server-side forwarder for site enquiries.
// The admin API only accepts browser POSTs from its allow-listed origins,
// so the public site posts here and this function relays the lead server-to-server.
module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'method' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object') {
    res.status(400).json({ ok: false, error: 'body' });
    return;
  }
  const payload = {
    name: String(body.name || '').slice(0, 120),
    phone: String(body.phone || '').slice(0, 40),
    message: String(body.message || '').slice(0, 2000),
    listing: String(body.listing || '').slice(0, 300),
    source: String(body.source || 'direct').slice(0, 40),
    hp: String(body.hp || '')
  };
  if (payload.phone.replace(/\D/g, '').length < 8) {
    res.status(400).json({ ok: false, error: 'phone' });
    return;
  }
  try {
    const upstream = await fetch('https://yan-admin.vercel.app/api/public-enquiry', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const text = await upstream.text();
    res.status(upstream.status === 200 ? 200 : 502);
    res.setHeader('content-type', 'application/json');
    res.send(upstream.status === 200 ? text : JSON.stringify({ ok: false, error: 'upstream' }));
  } catch (e) {
    res.status(502).json({ ok: false, error: 'network' });
  }
};
