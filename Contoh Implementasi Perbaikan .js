// Contoh fungsi HTML encoding sederhana untuk konteks HTML body
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;'
  }[char]));
}

app.get('/profile', async (req, res) => {
  const rawId = String(req.query.id ?? '');
  const rawName = String(req.query.name ?? '').trim();

  // 1. Validasi server-side berbasis allowlist & tipe data
  if (!/^\d+$/.test(rawId)) {
    return res.status(400).send('Invalid ID');
  }
  const userId = Number.parseInt(rawId, 10);

  if (rawName.length === 0 || rawName.length > 100 || !/^[\p{L}\s'-]+$/u.test(rawName)) {
    return res.status(400).send('Invalid name');
  }

  // 2. Parameterized query / prepared statement (hindari SELECT *)
  const [rows] = await db.execute(
    'SELECT id, username FROM users WHERE id = ?',
    [userId]
  );

  // 3. Output encoding sesuai konteks HTML (atau gunakan template auto-escaping)
  const safeName = escapeHtml(rawName);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(`<p>Welcome ${safeName}</p>`);
});
