// Decides whether the signed-in Deriv user may see the simulated account.
// The browser sends its Deriv access token; THIS function asks Deriv which
// account IDs belong to that token and compares them to an allow-list kept
// in a Vercel environment variable, so the allow-list never ships to the
// browser and IDs can't be faked from the page.
//
// Env vars (Vercel -> Project -> Settings -> Environment Variables):
//   SIM_ALLOWED_ACCOUNT_IDS  comma-separated Deriv account IDs, e.g. "CR123456,DOT90004580"
//   DERIV_CLIENT_ID          already set for the login flow
//
// Fails closed: anything missing or failing means "not allowed".

const ACCOUNTS_URL = 'https://api.derivws.com/trading/v1/options/accounts';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.status(405).json({ allowed: false });
    return;
  }

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const appId = process.env.DERIV_CLIENT_ID;
  const allowList = (process.env.SIM_ALLOWED_ACCOUNT_IDS || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  if (!token || !appId || allowList.length === 0) {
    res.status(200).json({ allowed: false });
    return;
  }

  try {
    const r = await fetch(ACCOUNTS_URL, {
      headers: { Authorization: `Bearer ${token}`, 'Deriv-App-ID': appId },
    });
    if (!r.ok) {
      res.status(200).json({ allowed: false });
      return;
    }
    const body = await r.json();
    const list = Array.isArray(body) ? body
      : Array.isArray(body && body.data) ? body.data
      : Array.isArray(body && body.accounts) ? body.accounts
      : [];
    const ids = list
      .map((a) => String((a && (a.account_id || a.loginid || a.id)) || '').toUpperCase())
      .filter(Boolean);

    res.status(200).json({ allowed: ids.some((id) => allowList.includes(id)) });
  } catch (err) {
    res.status(200).json({ allowed: false });
  }
};
