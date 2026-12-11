module.exports = function pricingMarket(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const country = String(req.headers['x-vercel-ip-country'] || '').trim().toUpperCase();
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.status(200).json({ country: /^[A-Z]{2}$/.test(country) ? country : null });
};
