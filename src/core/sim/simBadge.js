// The always-on SIMULATED tag. There is deliberately no setting to turn it
// off: whenever the simulated account is active, every page that talks to
// the connection layer (and the analytics page) shows it.

const ID = 'simAccountBadge';

export function showSimBadge() {
  if (typeof document === 'undefined') return;

  const add = () => {
    if (!document.title.startsWith('[SIM]')) document.title = '[SIM] ' + document.title;
    if (document.getElementById(ID)) return;

    const badge = document.createElement('div');
    badge.id = ID;
    badge.textContent = 'SIMULATED ACCOUNT · no real money';
    badge.style.cssText = [
      'position:fixed', 'top:6px', 'left:50%', 'transform:translateX(-50%)',
      'z-index:2147483647', 'pointer-events:none',
      'font:700 10px/1 "JetBrains Mono",monospace', 'letter-spacing:0.08em',
      'padding:5px 14px', 'border-radius:100px', 'white-space:nowrap',
      'color:#1a1200', 'background:#ffb347',
      'box-shadow:0 0 12px rgba(255,179,71,0.6)'
    ].join(';');
    document.body.appendChild(badge);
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
