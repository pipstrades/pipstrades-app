// Asks the server once per browser session whether this Deriv user may use
// the simulated account. The answer is cached for the session; a network
// failure is NOT cached (so it retries on the next page load) and counts
// as "not allowed".

import { getToken } from '/src/core/auth/tokenManager.js';
import { hasCheckedSimAccess, isSimAllowed, setSimAllowed } from '/src/core/state/accountPreference.js';

export async function checkSimAccess() {
  if (hasCheckedSimAccess()) return isSimAllowed();

  const token = getToken();
  if (!token) return false;

  try {
    const res = await fetch('/api/sim/access', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return false;
    const body = await res.json();
    const allowed = body && body.allowed === true;
    setSimAllowed(allowed);
    return allowed;
  } catch (err) {
    return false;
  }
}
