// Settings and persisted balance for the simulated account only.
// Win rate: blank = fair odds (each contract wins with its own nominal
// probability, like real trading). A number overrides it.

const WIN_KEY = 'pipstrades_simacct_winrate';
const BAL_KEY = 'pipstrades_simacct_balance';
const START_BALANCE = 10000;

export function getWinOverride() {
  try {
    const raw = localStorage.getItem(WIN_KEY);
    if (raw === null || raw === '') return null;
    const v = parseFloat(raw);
    return isNaN(v) ? null : Math.min(100, Math.max(0, v));
  } catch (e) { return null; }
}

export function setWinOverride(v) {
  try {
    if (v === null) localStorage.removeItem(WIN_KEY);
    else localStorage.setItem(WIN_KEY, String(v));
  } catch (e) { /* ignore */ }
}

export function loadBalance() {
  try {
    const v = parseFloat(localStorage.getItem(BAL_KEY));
    if (!isNaN(v)) return v;
  } catch (e) { /* ignore */ }
  return START_BALANCE;
}

export function saveBalance(v) {
  try { localStorage.setItem(BAL_KEY, String(v)); } catch (e) { /* ignore */ }
}
