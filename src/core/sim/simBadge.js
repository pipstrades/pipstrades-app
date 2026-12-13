// The on-screen "SIMULATED ACCOUNT" pill has been removed. While the
// simulated account is active, the only marker left here is the "[SIM]"
// prefix on the browser tab title.

const ID = 'simAccountBadge';

export function showSimBadge() {
  if (typeof document === 'undefined') return;

  const add = () => {
    if (!document.title.startsWith('[SIM]')) document.title = '[SIM] ' + document.title;
    // Clear any pill left over from an earlier version.
    const old = document.getElementById(ID);
    if (old) old.remove();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
}

export function hideSimBadge() {
  if (typeof document === 'undefined') return;
  const el = document.getElementById(ID);
  if (el) el.remove();
  if (document.title.startsWith('[SIM] ')) document.title = document.title.slice(6);
}
