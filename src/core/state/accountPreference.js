// Which account the app trades on: 'demo' | 'real' | 'simulated'.
// 'simulated' only counts if the server has confirmed this user is on the
// allow-list (see /api/sim/access). Otherwise it quietly resolves to demo.

const PREF_KEY = 'pipstrades_account_type';
const ACCESS_KEY = 'pipstrades_sim_access';

function read(key) {
  try { return sessionStorage.getItem(key); } catch (e) { return null; }
}
function write(key, value) {
  try { sessionStorage.setItem(key, value); } catch (e) { /* ignore */ }
}

export function hasCheckedSimAccess() { return read(ACCESS_KEY) !== null; }
export function isSimAllowed() { return read(ACCESS_KEY) === '1'; }
export function setSimAllowed(allowed) { write(ACCESS_KEY, allowed ? '1' : '0'); }

export function getAccountType() {
  const stored = read(PREF_KEY);
  if (stored === 'real') return 'real';
  if (stored === 'simulated' && isSimAllowed()) return 'simulated';
  return 'demo';
}

export function setAccountType(type) {
  if (type === 'simulated' && !isSimAllowed()) type = 'demo';
  write(PREF_KEY, type === 'real' || type === 'simulated' ? type : 'demo');
}
