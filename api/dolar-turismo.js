export function parseTurismo(html) {
  const m = html.match(/id="nacional"[^>]*value="([0-9]+,[0-9]+)"/);
  if (!m) return null;
  const rate = parseFloat(m[1].replace(',', '.'));
  return rate > 0 ? rate : null;
}

export default async function handler(req, res) {
  try {
    const r = await fetch('https://dolarhoje.com/dolar-turismo/', {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; IntuTrips/1.0)' },
    });
    const rate = parseTurismo(await r.text());
    if (!rate) throw new Error('parse');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60');
    res.status(200).json({ rate, source: 'dolarhoje.com', fetchedAt: new Date().toISOString() });
  } catch {
    res.status(502).json({ error: 'unavailable' });
  }
}
